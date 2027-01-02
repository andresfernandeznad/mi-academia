import { ChangeDetectionStrategy, Component, input, linkedSignal } from '@angular/core';

/** Copies a prompt for the learner's own assistant. The app never calls any AI. */
@Component({
  selector: 'app-copy-prompt',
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
    <button type="button" class="button" [class.primary]="primary()" (click)="copy()">{{ label() }}</button>
    <p role="status">
      @switch (state()) {
        @case ('copied') {
          Copiado. {{ copied() }}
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
export class CopyPrompt {
  readonly prompt = input.required<string>();
  readonly label = input.required<string>();
  /** What to do with it once copied. */
  readonly copied = input.required<string>();
  readonly primary = input(false);

  protected readonly state = linkedSignal<string, 'idle' | 'copied' | 'manual'>({ source: this.prompt, computation: () => 'idle' });

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.prompt());
      this.state.set('copied');
    } catch {
      this.state.set('manual');
    }
  }
}
