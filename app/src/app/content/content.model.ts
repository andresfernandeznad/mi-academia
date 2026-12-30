// Shape of the compiled content that the app reads from /content/*.json.
// Produced by scripts/build-content.ts from the repo-level content/ folder.

export type QuestionType = 'quiz' | 'find-the-bug' | 'design-decision';

interface QuestionBase {
  id: string;
  prompt: string;
  code?: string;
  explanation: string;
}

/** Multiple choice; `answer` is the index of the correct option. */
export interface QuizQuestion extends QuestionBase {
  type: 'quiz';
  options: string[];
  answer: number;
}

/** The learner picks the faulty line; `answer` is a 1-based line number of `code`. */
export interface FindTheBugQuestion extends QuestionBase {
  type: 'find-the-bug';
  code: string;
  answer: number;
}

/** Self-assessed; `answer` is the index of the recommended option. */
export interface DesignDecisionQuestion extends QuestionBase {
  type: 'design-decision';
  options: string[];
  answer: number;
}

export type Question = QuizQuestion | FindTheBugQuestion | DesignDecisionQuestion;

export interface LessonSummary {
  id: string;
  title: string;
  minutes: number;
  /** A lesson counts as completed once every one of these questions has a review card. */
  questionIds: string[];
}

export interface Lesson extends Omit<LessonSummary, 'questionIds'> {
  moduleId: string;
  sources: string[];
  /** Lesson body, rendered from Markdown at build time. */
  html: string;
  questions: Question[];
}

/** Practice project of a module: its tests run in a GitHub Actions workflow. */
export interface ProjectRef {
  /** "owner/name" of a public repository. */
  repo: string;
  /** File name of the workflow, e.g. "curso-0-tickets-cli.yml". */
  workflow: string;
}

/** What the index says about a project: enough to name it, link to it and ask GitHub about it. */
export interface ProjectSummary extends ProjectRef {
  title: string;
}

/** Compiled to /content/<module>/proyecto.json from the README of the project. */
export interface ProjectBrief {
  moduleId: string;
  title: string;
  /** README without its title, rendered from Markdown at build time. */
  html: string;
}

export interface ModuleSummary {
  id: string;
  title: string;
  hours: number;
  /** False when the module is planned in the roadmap but has no content yet. */
  available: boolean;
  description?: string;
  /** Absent when the module has no practice project yet. */
  project?: ProjectSummary;
  lessons: LessonSummary[];
}

export interface Phase {
  id: string;
  title: string;
  modules: ModuleSummary[];
}

/** A question plus where it comes from. Compiled to /content/questions.json for the daily review. */
export type ReviewQuestion = Question & {
  moduleId: string;
  lessonId: string;
  lessonTitle: string;
};

/** Compiled to /content/index.json. */
export interface ContentIndex {
  title: string;
  phases: Phase[];
}
