import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/roadmap/roadmap.page').then((m) => m.RoadmapPage) },
  { path: 'm/:moduleId', loadComponent: () => import('./features/module/module.page').then((m) => m.ModulePage) },
  // Before the lesson route: "proyecto" is a reserved lesson id (compile-content.ts).
  {
    path: 'm/:moduleId/proyecto',
    loadComponent: () => import('./features/project/project.page').then((m) => m.ProjectPage),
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
  { path: 'repaso', loadComponent: () => import('./features/review/review.page').then((m) => m.ReviewPage) },
  { path: 'cuenta', loadComponent: () => import('./features/account/account.page').then((m) => m.AccountPage) },
  { path: 'privacidad', loadComponent: () => import('./features/privacy/privacy.page').then((m) => m.PrivacyPage) },
  { path: '**', redirectTo: '' },
];
