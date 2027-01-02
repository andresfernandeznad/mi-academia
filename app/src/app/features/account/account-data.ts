import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ActiveAccount } from '../../account/active-account';
import { BackupService } from '../../backup/backup.service';
import { AuthService } from '../../sync/auth.service';
import { SUPABASE_CONFIG } from '../../sync/supabase.config';

/** Export, import and delete the progress of the active account. */
@Component({
  selector: 'app-account-data',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './account.page.scss',
  template: `
    <section class="data">
      <h2>Tus datos</h2>
      <p>
        Guarda una copia de tu progreso o recupérala en otro navegador. Al recuperarla se suma a lo que ya haya: no se
        pierde nada. <a routerLink="/privacidad">Qué se guarda y dónde</a>
      </p>
      <div class="actions">
        <button type="button" class="button" (click)="export()">Exportar progreso</button>
        <button type="button" class="button" (click)="file.click()">Recuperar una copia</button>
        <input #file type="file" accept=".json,application/json" hidden aria-label="Copia de tu progreso" (change)="import(file)" />
      </div>
      <p class="note" role="status">{{ message() }}</p>

      <h2>Borrar mi progreso</h2>
      @if (needsSession()) {
        <p>Entra con GitHub antes de borrar: si no, la copia de la nube se quedaría.</p>
      } @else if (auth.user() && !canDeleteCloud) {
        <p>Con cuenta todavía no se puede: falta un permiso en la base de datos. Mientras tanto, puedes exportarlo.</p>
      } @else if (confirming()) {
        <p>
          Se borran tus respuestas, tus repasos, tus días de estudio y los objetivos marcados, en este
          dispositivo{{ auth.user() ? ' y en la nube' : '' }}. <strong>No se puede deshacer.</strong>
          @if (auth.user()) {
            Si usas otro dispositivo, bórralo también allí, o volverá a subir su copia.
          }
        </p>
        <div class="actions">
          <button type="button" class="button danger" [disabled]="busy()" (click)="remove()">Sí, borrar todo</button>
          <button type="button" class="button" [disabled]="busy()" (click)="confirming.set(false)">Cancelar</button>
        </div>
      } @else {
        <button type="button" class="button" (click)="confirming.set(true)">Borrar mi progreso</button>
      }
      @if (failed()) {
        <p class="error" role="alert">No se pudo borrar todo. Comprueba la conexión e inténtalo de nuevo.</p>
      }
    </section>
  `,
})
export class AccountData {
  private readonly backup = inject(BackupService);
  private readonly document = inject(DOCUMENT);
  private readonly account = inject(ActiveAccount).current;
  protected readonly auth = inject(AuthService);

  protected readonly canDeleteCloud = inject(SUPABASE_CONFIG).canDelete;

  protected readonly message = signal('');
  protected readonly confirming = signal(false);
  protected readonly busy = signal(false);
  protected readonly failed = signal(false);
  protected readonly needsSession = computed(() => !!this.account && !this.auth.user());

  protected async export(): Promise<void> {
    const backup = await this.backup.export();
    const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }));
    const link = this.document.createElement('a');
    link.href = url;
    link.download = `mi-academia-${backup.exportedAt.slice(0, 10)}.json`;
    link.click();
    // Safari starts the download after the click returns.
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    this.message.set(`Copia creada: ${backup.cards.length} preguntas y ${backup.days.length} días de estudio.`);
  }

  protected async import(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    if (!file) return;
    try {
      const result = await this.backup.import(await file.text());
      this.message.set(
        result
          ? `Recuperadas ${result.cards} preguntas y ${result.days} días de estudio.`
          : 'Ese fichero no es una copia válida de Mi Academia. No se ha cambiado nada.',
      );
    } catch {
      this.message.set('No se pudo guardar la copia en este navegador. Inténtalo de nuevo.');
    }
    // So that choosing the same file again fires a change.
    input.value = '';
  }

  protected async remove(): Promise<void> {
    this.busy.set(true);
    this.failed.set(false);
    try {
      await this.backup.deleteEverything();
    } catch {
      this.failed.set(true);
    } finally {
      this.busy.set(false);
    }
  }
}
