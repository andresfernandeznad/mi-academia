import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActiveAccount } from '../../account/active-account';
import { UnclaimedProgressService } from '../../account/unclaimed-progress.service';
import { UnclaimedSummaryPipe } from '../../account/unclaimed-summary.pipe';
import { AuthService } from '../../sync/auth.service';
import { SyncService } from '../../sync/sync.service';
import { AccountData } from './account-data';

@Component({
  selector: 'app-account-page',
  imports: [AccountData, UnclaimedSummaryPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './account.page.scss',
  template: `
    <div class="sheet">
      <h1 class="page-title">Cuenta</h1>

      @if (!auth.configured()) {
        <p class="lead">
          La sincronización no está configurada en esta instalación. Tu progreso se guarda solo en este dispositivo.
        </p>
      } @else if (auth.user(); as user) {
        <div class="identity">
          @if (user.avatarUrl) {
            <img [src]="user.avatarUrl" alt="" width="48" height="48" />
          }
          <div>
            <p class="login">&#64;{{ user.login }}</p>
            <p class="meta">Conectado con GitHub</p>
          </div>
        </div>

        <p class="sync-status" role="status" [attr.data-status]="sync.status()">{{ statusText() }}</p>

        <div class="actions">
          <button type="button" class="button" [disabled]="sync.status() === 'syncing'" (click)="sync.syncNow()">
            Sincronizar ahora
          </button>
          <button type="button" class="button" (click)="auth.signOut()">Salir</button>
        </div>
        <p class="note">Al salir, tu progreso deja de verse aquí. Vuelve cuando entres otra vez.</p>
      } @else if (account; as account) {
        <p class="lead">
          Estás viendo el progreso de <span class="login">&#64;{{ account.login }}</span> guardado en este dispositivo, pero su
          sesión no está abierta. Puedes seguir estudiando; para sincronizar, entra de nuevo.
        </p>
        <div class="actions">
          <button type="button" class="button primary" (click)="auth.signIn()">Entrar con GitHub</button>
          <button type="button" class="button" (click)="auth.signOut()">Salir</button>
        </div>
      } @else {
        <p class="lead">
          Entra con GitHub para guardar tu progreso en la nube y seguir en el móvil o en el ordenador donde lo dejaste.
          Sin cuenta, todo funciona igual pero solo en este dispositivo.
        </p>
        <button type="button" class="button primary" (click)="auth.signIn()">Entrar con GitHub</button>
      }

      @if (auth.error(); as message) {
        <p class="error" role="alert">{{ message }}</p>
      }

      <!-- While the banner is asking, repeating the question here would only add noise. -->
      @if (!unclaimed.asking() && unclaimed.found(); as found) {
        <section class="unclaimed">
          <h2>Progreso sin cuenta</h2>
          <p>En este dispositivo hay {{ found | unclaimedSummary }} sin cuenta. Únelo a la tuya solo si es tuyo.</p>
          <button type="button" class="button" [disabled]="unclaimed.busy()" (click)="unclaimed.claim()">Unir a mi cuenta</button>
          @if (unclaimed.failed()) {
            <p class="error" role="alert">No se pudo unir. No se ha perdido nada: inténtalo de nuevo.</p>
          }
        </section>
      }

      <app-account-data />
    </div>
  `,
})
export class AccountPage {
  protected readonly auth = inject(AuthService);
  protected readonly account = inject(ActiveAccount).current;
  protected readonly unclaimed = inject(UnclaimedProgressService);
  protected readonly sync = inject(SyncService);

  protected readonly statusText = computed(() => {
    switch (this.sync.status()) {
      case 'syncing':
        return 'Sincronizando…';
      case 'synced': {
        const at = this.sync.lastSyncedAt();
        return at ? `Sincronizado a las ${new Date(at).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}` : 'Sincronizado';
      }
      case 'offline':
        return 'Sin conexión. Se sincronizará cuando vuelva la conexión.';
      case 'error':
        return 'No se pudo sincronizar. Tu progreso sigue guardado en este dispositivo.';
      default:
        return '';
    }
  });
}
