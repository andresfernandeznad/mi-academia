import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Guide } from '../../content/content.model';

/** The documents of the academy: the list, or one of them. */
@Component({
  selector: 'app-guide-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .page-title {
      margin-bottom: 16px;
    }
  `,
  template: `
    @if (guideId()) {
      <a class="back" routerLink="/guia">← Guía</a>
    } @else {
      <a class="back" routerLink="/">← Roadmap</a>
    }
    @if (guides.error()) {
      <p class="state">No se pudo cargar la guía. Comprueba la conexión y recarga la página.</p>
    } @else if (guides.isLoading()) {
      <p class="state">Cargando la guía…</p>
    } @else if (guide(); as guide) {
      <div class="sheet">
        <h1 class="page-title">{{ guide.title }}</h1>
        <!-- Trusted HTML rendered from our own documents at build time; Angular still sanitizes it. -->
        <article class="prose" [innerHTML]="guide.html"></article>
      </div>
    } @else if (guideId()) {
      <p class="state">Ese apartado no existe.</p>
    } @else {
      <div class="sheet">
        <h1 class="page-title">Guía de Mi Academia</h1>
        <ol class="rows">
          @for (item of guides.value(); track item.id; let i = $index) {
            <li>
              <a class="row" [routerLink]="['/guia', item.id]">
                <span class="index">0{{ i + 1 }}</span>
                <span>
                  <span class="title">{{ item.title }}</span>
                  <span class="sub">{{ item.summary }}</span>
                </span>
                <span class="aside" aria-hidden="true">→</span>
              </a>
            </li>
          }
        </ol>
      </div>
    }
  `,
})
export class GuidePage {
  /** Bound from the optional :guideId route param. */
  readonly guideId = input<string>();
  protected readonly guides = httpResource<Guide[]>(() => 'content/guias.json');
  protected readonly guide = computed(() =>
    this.guides.hasValue() ? this.guides.value().find((guide) => guide.id === this.guideId()) : undefined,
  );
}
