import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { AskContext, askPrompt } from './ask-prompt';
import { CopyPrompt } from './copy-prompt';

/** A tutor for the open lesson or exercise, in the learner's own assistant. */
@Component({
  selector: 'app-ask-ai',
  imports: [CopyPrompt],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-copy-prompt
      label="Preguntar a tu IA"
      copied="Pégalo en el asistente que uses: te guiará sin darte la solución."
      [prompt]="prompt()"
    />
  `,
})
export class AskAi {
  readonly kind = input.required<AskContext['kind']>();
  readonly title = input.required<string>();
  readonly html = input.required<string>();

  private readonly document = inject(DOCUMENT);
  protected readonly prompt = computed(() =>
    askPrompt({ kind: this.kind(), title: this.title(), url: this.document.location.href, html: this.html() }),
  );
}
