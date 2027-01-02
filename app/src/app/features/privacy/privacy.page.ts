import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-privacy-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="back" routerLink="/cuenta">← Cuenta</a>
    <div class="sheet">
      <h1 class="page-title">Qué se guarda y dónde</h1>
      <article class="prose">
        <h2>Sin cuenta</h2>
        <p>
          Todo se queda en tu navegador: qué preguntas has respondido y cuándo toca repasarlas, los días que has estudiado,
          los objetivos que marcas, tus entregas, tu repositorio de prácticas, el borrador de tu portfolio, la salida que eliges y el tema. No hay anuncios, cookies de
          seguimiento ni analítica. Lo que escribes en las respuestas abiertas y en los simulacros no se guarda.
        </p>
        <h2>Si entras con GitHub</h2>
        <p>
          Para tener tu progreso en varios dispositivos, se copian a una base de datos de
          <a href="https://supabase.com/privacy">Supabase</a>:
        </p>
        <ul>
          <li>el estado de repaso de cada pregunta y la fecha del último cambio;</li>
          <li>los días que has estudiado;</li>
          <li>los datos de tu cuenta que da GitHub: usuario, correo, nombre y foto.</li>
        </ul>
        <p>
          Cada cuenta solo puede leer y cambiar sus propias filas. Quien administra la base puede verlas. Las cuentas se
          comparten con studyplanner, otra app de la misma persona.
        </p>
        <h2>Lo que ven otros servicios</h2>
        <p>
          La app está publicada en GitHub Pages y pregunta a GitHub por el resultado de tus tests y, si lo pides, por tu README. Por eso GitHub recibe tu
          dirección IP, como con cualquier web, según su
          <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">política de privacidad</a>.
        </p>
        <h2>Llevártelo o borrarlo</h2>
        <p>
          En <a routerLink="/cuenta">Cuenta</a> puedes exportar tu progreso y borrarlo, también el de la
          nube. Para eliminar la cuenta misma, pídelo en
          <a href="https://github.com/andresfernandeznad/mi-academia/issues">una issue del repositorio</a>, sin poner datos
          personales. «Salir» no borra nada: tu progreso sigue en el dispositivo, sin cifrar.
        </p>
      </article>
    </div>
  `,
})
export class PrivacyPage {}
