import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';

const NEW_ISSUE = 'https://github.com/andresfernandeznad/mi-academia/issues/new';

/** Opens a GitHub issue already filled in with what is wrong. Nothing of the learner goes in it. */
@Component({
  selector: 'app-report-link',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    a {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      font-size: 0.875rem;
      color: var(--muted);
    }
  `,
  template: `<a [href]="url()" target="_blank" rel="noopener">¿Hay un error? Avísanos en GitHub ↗</a>`,
})
export class ReportLink {
  /** What it is about: «la lección», «la pregunta»… */
  readonly kind = input.required<string>();
  readonly id = input.required<string>();

  private readonly document = inject(DOCUMENT);
  protected readonly url = computed(() => {
    const page = this.document.location;
    const body = [
      `Contenido: ${this.kind()} \`${this.id()}\``,
      // Without the query: it is what the learner was looking for.
      `Página: ${page.origin}${page.pathname}`,
      '',
      '**Qué está mal:**',
      '',
      '**Qué debería decir, con su fuente si la tienes:**',
      '',
      '_Las issues son públicas: no pongas datos personales._',
    ].join('\n');
    return `${NEW_ISSUE}?${new URLSearchParams({ title: `Error en ${this.kind()} ${this.id()}`, body })}`;
  });
}
