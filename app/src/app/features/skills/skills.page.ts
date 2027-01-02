import { ChangeDetectionStrategy, Component, computed, effect, inject, untracked } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { ModuleSummary, ProjectRef, Skill } from '../../content/content.model';
import { ContentService } from '../../content/content.service';
import { EvidenceService } from '../../evidence/evidence.service';
import { LearnerRepoService } from '../../project-status/learner-repo.service';
import { ProjectStatusService } from '../../project-status/project-status.service';
import { Evidence, pathSkills } from '../../skills/skills';
import { STUDY_PATHS, StudyPathService } from '../../skills/study-path.service';

/** What the learner can prove, and what is missing for the path they choose. */
@Component({
  selector: 'app-skills-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './skills.page.scss',
  templateUrl: './skills.page.html',
})
export class SkillsPage {
  protected readonly content = inject(ContentService);
  protected readonly path = inject(StudyPathService);
  protected readonly evidence = inject(EvidenceService);
  private readonly status = inject(ProjectStatusService);
  private readonly repos = inject(LearnerRepoService);

  protected readonly paths = STUDY_PATHS;
  protected readonly skills = httpResource<Skill[]>(() => 'content/competencias.json');

  private readonly modules = computed(() =>
    this.content.index.hasValue() ? this.content.index.value().phases.flatMap((phase) => phase.modules) : [],
  );

  protected readonly groups = computed(() => {
    if (!this.skills.hasValue() || this.modules().length === 0) return undefined;
    const { core, helpful } = pathSkills(this.skills.value(), this.modules(), this.path.current(), (m) => this.evidenceOf(m));
    return {
      total: core.length,
      proven: core.filter((skill) => skill.state === 'proven').length,
      sections: [
        { title: 'Imprescindibles', skills: core },
        { title: 'Ayudan, pero no son imprescindibles', skills: helpful },
      ].filter((section) => section.skills.length > 0),
    };
  });

  constructor() {
    effect(() => {
      const projects = this.modules().flatMap((module) => module.project?.tests ?? []);
      untracked(() => this.status.check(projects));
    });
  }

  /** The successful runs of the learner's repository. */
  protected proofUrl(tests: ProjectRef): string {
    const { repo, workflow } = this.repos.resolve(tests) ?? tests;
    return `https://github.com/${repo}/actions/workflows/${workflow}?query=is%3Asuccess+event%3Apush`;
  }

  private evidenceOf(module: ModuleSummary): Evidence {
    if (!module.project) return 'soon';
    const { proof } = this.evidence.of(module);
    return !proof ? 'pending' : proof === 'tests' ? 'proven' : 'delivered';
  }
}
