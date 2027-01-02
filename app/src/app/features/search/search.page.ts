import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { SearchEntry } from '../../content/content.model';
import { search, toIndex } from '../../search/search';

/** Search in lessons and exercises, in the browser and offline. The query is in the address, so "back" returns to it. */
@Component({
  selector: 'app-search-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    label {
      display: block;
      margin: 16px 0 4px;
      font-weight: 600;
    }
    input {
      width: 100%;
      min-height: 48px;
      padding: 0 12px;
      border: 1px solid var(--border-strong);
      border-radius: 0;
      background: var(--surface);
      color: var(--ink);
      font: inherit;
    }
    .rows {
      margin-top: 8px;
    }
    .row {
      display: block;
    }
    .snippet {
      display: block;
      font-size: 0.9375rem;
      overflow-wrap: anywhere;
    }
    mark {
      background: none;
      color: var(--accent-ink);
      font-weight: 600;
    }
  `,
  template: `
    <a class="back" routerLink="/">← Roadmap</a>
    <div class="sheet">
      <h1 class="page-title">Buscar</h1>
      <label for="query">En las lecciones y los ejercicios</label>
      <input #box id="query" type="search" autocomplete="off" enterkeyhint="search" [value]="q()" (input)="look(box.value)" />
      @if (pages.error()) {
        <p class="state">No se pudo cargar el buscador. Comprueba la conexión y recarga la página.</p>
      } @else if (q().trim().length > 1) {
        <p class="meta" role="status">
          {{ results().length === 0 ? 'Nada con esas palabras. Prueba con menos o con otras.' : results().length === 1 ? '1 resultado' : results().length + ' resultados' }}
        </p>
        <ul class="rows">
          @for (result of results(); track result.entry.path) {
            <li>
              <a class="row" [routerLink]="'/' + result.entry.path">
                <span class="title">{{ result.entry.title }}</span>
                <span class="sub">{{ result.entry.module }}</span>
                <span class="snippet">{{ result.snippet.before }}<mark>{{ result.snippet.match }}</mark>{{ result.snippet.after }}</span>
              </a>
            </li>
          }
        </ul>
      }
    </div>
  `,
})
export class SearchPage {
  /** Bound from the query param. */
  readonly q = input('', { transform: (value?: string) => value ?? '' });
  private readonly router = inject(Router);
  protected readonly pages = httpResource<SearchEntry[]>(() => 'content/busqueda.json');
  private readonly index = computed(() => toIndex(this.pages.hasValue() ? this.pages.value() : []));
  protected readonly results = computed(() => search(this.index(), this.q()));

  protected look(text: string): void {
    void this.router.navigate([], { queryParams: { q: text || null }, replaceUrl: true });
  }
}
