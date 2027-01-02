import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Simulation, SimulationKind } from '../../content/content.model';

const KIND_NAMES: Record<SimulationKind, string> = {
  incident: 'Una caída con sus registros',
  client: 'Un cliente que pide algo ambiguo',
  change: 'El cambio de un agente',
};

/** From what has been learnt to the work: cases, the portfolio and the interviews. */
@Component({
  selector: 'app-practice-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .intro {
      max-width: var(--measure);
      margin: 12px 0 0;
      color: var(--muted);
    }
    section {
      max-width: var(--measure);
      margin-top: 28px;
    }
    h2 {
      margin: 0 0 8px;
      font-size: 1.125rem;
    }
    p {
      margin: 0 0 12px;
    }
    .row {
      grid-template-columns: 1fr auto;
    }
  `,
  template: `
    <a class="back" routerLink="/">← Roadmap</a>
    <div class="sheet">
      <h1 class="page-title">Practicar para el trabajo</h1>
      <p class="intro">Aquí no hay temario nuevo: usas lo que sabes en situaciones como las de un puesto real.</p>
      <section>
        <h2>Simulacros</h2>
        <p>Casos inventados que se resuelven sin ayuda. Decides y comparas con una decisión razonada.</p>
        @if (simulations.error()) {
          <p class="state">No se pudieron cargar. Comprueba la conexión y recarga la página.</p>
        } @else {
          <ul class="rows">
            @for (simulation of simulations.value(); track simulation.id) {
              <li>
                <a class="row" [routerLink]="['/simulacros', simulation.id]">
                  <span>
                    <span class="title">{{ simulation.title }}</span>
                    <span class="sub">{{ kindNames[simulation.kind] }}</span>
                    @if (simulation.modules.length > 0) {
                      <span class="sub">Mejor después de: {{ modulesOf(simulation) }}</span>
                    }
                  </span>
                  <span class="aside">{{ simulation.minutes }} min</span>
                </a>
              </li>
            }
          </ul>
        }
      </section>
      <section>
        <h2>Portfolio</h2>
        <p>Una página con tus proyectos y tus decisiones, lista para publicar gratis en tu GitHub.</p>
        <a class="button" routerLink="/portfolio">Preparar mi portfolio</a>
      </section>
      <section>
        <h2>Entrevistas</h2>
        <p>Un guion para que tu propio asistente te entreviste sobre tu proyecto. Después, cada punto débil te lleva a su módulo.</p>
        <a class="button" routerLink="/entrevistas">Preparar una entrevista</a>
      </section>
    </div>
  `,
})
export class PracticePage {
  protected readonly simulations = httpResource<Simulation[]>(() => 'content/simulacros.json', { defaultValue: [] });
  protected readonly kindNames = KIND_NAMES;
  protected readonly modulesOf = (simulation: Simulation) => simulation.modules.map((module) => module.title).join(' y ');
}
