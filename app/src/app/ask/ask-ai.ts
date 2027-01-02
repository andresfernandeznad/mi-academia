import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input, linkedSignal } from '@angular/core';
import { AskContext, askPrompt } from './ask-prompt';

/** Copies a prompt for the learner's own assistant. The app never calls any AI. */
@Component({
  selector: 'app-ask-ai',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: block;
      max-width: var(--measure);
      margin: 24px 0;
    }
    p {
      margin: 8px 0 0;
      font-size: 0.875rem;
      color: var(--muted);
    }
    textarea {
      width: 100%;
      margin-top: 8px;
      border: 1px solid var(--border-strong);
      background: var(--inset);
      color: var(--ink);
      font-family: var(--font-mono);
      font-size: 0.8125rem;
    }
  `,
  template: `
    <button type="button" class="button" (click)="copy()">Preguntar a tu IA</button>
    <p role="status">
      @switch (state()) {
        @case ('copied') {
          Copiado. Pégalo en el asistente que uses: te guiará sin darte la solución.
        }
        @case ('manual') {
          El navegador no ha dejado copiarlo. Selecciona el texto y cópialo tú.
        }
        @default {
          Copia un texto para el asistente que ya uses. La app no envía nada.
        }
      }
    </p>
    @if (state() === 'manual') {
      <textarea rows="8" readonly aria-label="Texto para tu IA" [value]="prompt()"></textarea>
    }
  `,
})
export class AskAi {
  readonly kind = input.required<AskContext['kind']>();
  readonly title = input.required<string>();
  readonly html = input.required<string>();

  private readonly document = inject(DOCUMENT);
  protected readonly state = linkedSignal<string, 'idle' | 'copied' | 'manual'>({ source: this.html, computation: () => 'idle' });

  protected prompt(): string {
    return askPrompt({ kind: this.kind(), title: this.title(), url: this.document.location.href, html: this.html() });
  }

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.prompt());
      this.state.set('copied');
    } catch {
      this.state.set('manual');
    }
  }
}
