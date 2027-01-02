import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/roadmap/roadmap.page').then((m) => m.RoadmapPage) },
  { path: 'm/:moduleId', loadComponent: () => import('./features/module/module.page').then((m) => m.ModulePage) },
  // Before the lesson route: these are reserved lesson ids (compile-content.ts).
  {
    path: 'm/:moduleId/proyecto',
    data: { kind: 'proyecto' },
    loadComponent: () => import('./features/project/project.page').then((m) => m.ProjectPage),
  },
  {
    path: 'm/:moduleId/taller',
    data: { kind: 'taller' },
    loadComponent: () => import('./features/project/project.page').then((m) => m.ProjectPage),
  },
  {
    path: 'm/:moduleId/reto',
    data: { kind: 'reto' },
    loadComponent: () => import('./features/project/project.page').then((m) => m.ProjectPage),
  },
  {
    path: 'm/:moduleId/diagnostico',
    loadComponent: () => import('./features/diagnosis/diagnosis.page').then((m) => m.DiagnosisPage),
  },
  {
    path: 'm/:moduleId/:lessonId',
    loadComponent: () => import('./features/lesson/lesson.page').then((m) => m.LessonPage),
  },
  {
    path: 'ejercicios',
    loadComponent: () => import('./features/exercises/exercises.page').then((m) => m.ExercisesPage),
  },
  {
    path: 'competencias',
    loadComponent: () => import('./features/skills/skills.page').then((m) => m.SkillsPage),
  },
  { path: 'plan', loadComponent: () => import('./features/plan/plan.page').then((m) => m.PlanPage) },
  { path: 'guia', loadComponent: () => import('./features/guide/guide.page').then((m) => m.GuidePage) },
  { path: 'guia/:guideId', loadComponent: () => import('./features/guide/guide.page').then((m) => m.GuidePage) },
  { path: 'buscar', loadComponent: () => import('./features/search/search.page').then((m) => m.SearchPage) },
  { path: 'reforzar', loadComponent: () => import('./features/stats/stats.page').then((m) => m.StatsPage) },
  { path: 'practica', loadComponent: () => import('./features/practice/practice.page').then((m) => m.PracticePage) },
  {
    path: 'simulacros/:simulationId',
    loadComponent: () => import('./features/simulation/simulation.page').then((m) => m.SimulationPage),
  },
  { path: 'entrevistas', loadComponent: () => import('./features/interview/interview.page').then((m) => m.InterviewPage) },
  { path: 'portfolio', loadComponent: () => import('./features/portfolio/portfolio.page').then((m) => m.PortfolioPage) },
  { path: 'repaso', loadComponent: () => import('./features/review/review.page').then((m) => m.ReviewPage) },
  { path: 'cuenta', loadComponent: () => import('./features/account/account.page').then((m) => m.AccountPage) },
  { path: 'privacidad', loadComponent: () => import('./features/privacy/privacy.page').then((m) => m.PrivacyPage) },
  { path: '**', redirectTo: '' },
];
