import { Injectable, inject } from '@angular/core';
import { ActiveAccount, RELOAD } from '../account/active-account';
import { DELIVERIES_STORAGE_KEY, DeliveriesService } from '../evidence/deliveries.service';
import { OBJECTIVES_STORAGE_KEY, ObjectivesService } from '../exercises/objectives.service';
import { PORTFOLIO_STORAGE_KEY, PortfolioService } from '../portfolio/portfolio.service';
import { LEARNER_REPO_STORAGE_KEY, LearnerRepoService } from '../project-status/learner-repo.service';
import { PROJECT_FEEDBACK_STORAGE_KEY } from '../project-status/project-feedback.service';
import { PROJECT_STATUS_STORAGE_KEY } from '../project-status/project-status.service';
import { DailyLimit } from '../review/daily-limit';
import { ReviewRepository } from '../review/review.repository';
import { ReviewService } from '../review/review.service';
import { NOW } from '../review/today';
import { STUDY_PATH_STORAGE_KEY, StudyPathService } from '../skills/study-path.service';
import { StudyDaysRepository } from '../study-days/study-days.repository';
import { StudyDaysService } from '../study-days/study-days.service';
import { STUDY_PLAN_STORAGE_KEY, StudyPlanService } from '../today/study-plan.service';
import { AuthService } from '../sync/auth.service';
import { RemoteReviewStore } from '../sync/remote-review-store';
import { RemoteStudyDaysStore } from '../sync/remote-study-days-store';
import { SyncService } from '../sync/sync.service';
import { Backup, parseBackup } from './backup';

/** Lets the learner take their progress away, bring it back and delete it. Always the active account. */
@Injectable({ providedIn: 'root' })
export class BackupService {
  private readonly account = inject(ActiveAccount).current;
  private readonly auth = inject(AuthService);
  private readonly reviews = inject(ReviewService);
  private readonly days = inject(StudyDaysService);
  private readonly objectives = inject(ObjectivesService);
  private readonly repos = inject(LearnerRepoService);
  private readonly path = inject(StudyPathService);
  private readonly plan = inject(StudyPlanService);
  private readonly deliveries = inject(DeliveriesService);
  private readonly portfolio = inject(PortfolioService);
  private readonly limit = inject(DailyLimit);
  private readonly cardStore = inject(ReviewRepository);
  private readonly dayStore = inject(StudyDaysRepository);
  private readonly remoteCards = inject(RemoteReviewStore);
  private readonly remoteDays = inject(RemoteStudyDaysStore);
  private readonly sync = inject(SyncService);
  private readonly now = inject(NOW);
  private readonly reload = inject(RELOAD);

  async export(): Promise<Backup> {
    await Promise.all([this.reviews.ready, this.days.ready]);
    return {
      app: 'mi-academia',
      version: 1,
      exportedAt: this.now(),
      cards: this.reviews.allCards(),
      days: this.days.allDays().sort(),
      objectives: this.objectives.all(),
      repos: this.repos.all(),
      path: this.path.current(),
      plan: this.plan.current(),
      deliveries: this.deliveries.all(),
      portfolio: this.portfolio.draft(),
    };
  }

  /** Adds the file to what is here: the newest version of each card wins. Undefined if the file is not valid. */
  async import(text: string): Promise<{ cards: number; days: number } | undefined> {
    const backup = parseBackup(text);
    if (!backup) return undefined;
    await this.reviews.adopt(backup.cards);
    await this.days.adopt(backup.days);
    this.objectives.merge(backup.objectives);
    this.repos.merge(backup.repos);
    this.path.choose(backup.path);
    if (backup.plan) this.plan.change(backup.plan);
    this.deliveries.merge(backup.deliveries ?? {});
    if (backup.portfolio) this.portfolio.merge(backup.portfolio);
    return { cards: backup.cards.length, days: backup.days.length };
  }

  /**
   * Deletes the cloud copy first: if that fails, nothing has been lost here and the learner can retry.
   * Then the app reloads, because the services still hold the progress in memory.
   */
  async deleteEverything(): Promise<void> {
    const user = this.auth.user();
    // An account without session has a cloud copy that cannot be reached now.
    if (this.account && user?.key !== this.account.key) throw new Error('Sign in to delete the cloud copy');
    await this.sync.pause();
    try {
      if (user) {
        await this.remoteCards.deleteAll(user.id);
        await this.remoteDays.deleteAll(user.id);
      }
      await this.cardStore.clear();
      await this.dayStore.clear();
    } catch (error) {
      this.sync.resume();
      throw error;
    }
    const own = [
      OBJECTIVES_STORAGE_KEY,
      DELIVERIES_STORAGE_KEY,
      PORTFOLIO_STORAGE_KEY,
      LEARNER_REPO_STORAGE_KEY,
      STUDY_PATH_STORAGE_KEY,
      STUDY_PLAN_STORAGE_KEY,
    ].map((key) => [key, this.account?.key].filter(Boolean).join(':'));
    // Results of tests are kept by repository, not by account. They are only a copy of what GitHub says.
    for (const key of [...own, this.limit.key, PROJECT_STATUS_STORAGE_KEY, PROJECT_FEEDBACK_STORAGE_KEY]) {
      localStorage.removeItem(key);
    }
    this.reload();
  }
}
