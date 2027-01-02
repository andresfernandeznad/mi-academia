// Shape of the compiled content that the app reads from /content/*.json.
// Produced by scripts/build-content.ts from the repo-level content/ folder.

export type QuestionType = 'quiz' | 'find-the-bug' | 'design-decision' | 'open-answer' | 'review-change';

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

/** The learner writes, then compares with the model answer and ticks the criteria that they met. */
export interface OpenAnswerQuestion extends QuestionBase {
  type: 'open-answer';
  /** Model answer. */
  answer: string;
  /** 2 to 5 statements that can be checked with yes or no. */
  criteria: string[];
}

export interface ChangeIssue {
  /** 1-based lines of `code`. Marking any of them finds the issue. */
  lines: number[];
  explanation: string;
}

/** The learner marks every faulty line of a diff, or none: `issues` may be empty. */
export interface ReviewChangeQuestion extends QuestionBase {
  type: 'review-change';
  /** Every line starts with "+", "-" or a space. */
  code: string;
  issues: ChangeIssue[];
}

/** Answered by picking one thing. */
export type ChoiceQuestion = QuizQuestion | FindTheBugQuestion | DesignDecisionQuestion;

export type Question = ChoiceQuestion | OpenAnswerQuestion | ReviewChangeQuestion;

export interface LessonSummary {
  id: string;
  title: string;
  minutes: number;
  /** A lesson counts as completed once every one of these questions has a review card. */
  questionIds: string[];
}

/** Something the learner does outside the app because of a lesson. */
export interface OutsideTask {
  /** What to open. */
  open: string;
  /** What to do there. */
  how: string;
  /** What it teaches. */
  learn: string;
  /** True when it is the project of the module, which has its own page. */
  project?: boolean;
  /** True when it is its workshop. */
  workshop?: boolean;
}

export interface Lesson extends Omit<LessonSummary, 'questionIds'> {
  moduleId: string;
  sources: string[];
  outside?: OutsideTask;
  /** Lesson body, rendered from Markdown at build time. */
  html: string;
  questions: Question[];
}

/** The workflow that grades a practice project in GitHub Actions. */
export interface ProjectRef {
  /** "owner/name" of a public repository. With `grader`, only the name: each learner has their own copy. */
  repo: string;
  /** File name of the workflow, e.g. "curso-0-tickets-cli.yml". */
  workflow: string;
  /** Branch where the learner works: the feedback comes from its latest push. */
  branch: string;
  /** "owner/name" with the original tests. Only the runs graded by its workflows count. */
  grader?: string;
}

/** One goal of a project. `tested` ones are checked by the workflow; the learner ticks the rest. */
export interface ObjectiveSummary {
  /** Slug of the title: renaming an objective unticks it. */
  id: string;
  title: string;
  tested: boolean;
}

/**
 * Who writes it and with what support: by hand with the official documentation, by hand with a
 * guide of the academy (a lesson or the brief itself), or with a code agent.
 */
export type WayKind = 'docs' | 'guide' | 'agent';

export interface Way {
  kind: WayKind;
  html: string;
}

export interface Objective extends ObjectiveSummary {
  /** What to do and how to know it is done, rendered from Markdown at build time. */
  html: string;
  /** At least one. Several when part is done by hand and part with an agent. */
  ways: Way[];
}

/** What the index says about a project: enough to list it and show its progress. */
export interface ProjectSummary {
  title: string;
  /** Estimated time, e.g. "3–6 h". */
  time: string;
  /** Absent when nothing is graded automatically. */
  tests?: ProjectRef;
  objectives: ObjectiveSummary[];
  /** How many lessons of the module come before it. Absent: all of them. */
  after?: number;
}

/**
 * The practice project of a module, its workshop on code that somebody else wrote, or the short
 * exercise without help of 30 days later. Also its address.
 */
export type ExerciseKind = 'proyecto' | 'taller' | 'reto';

/** Compiled to /content/<module>/<kind>.json from the guide of the exercise. */
export interface ProjectBrief {
  moduleId: string;
  kind: ExerciseKind;
  title: string;
  /** README up to its objectives, without the title, rendered from Markdown at build time. */
  html: string;
  objectives: Objective[];
  /** README after its objectives. */
  htmlAfter: string;
}

/** What the learner wants to become. Every exit includes the whole full stack trunk. */
export type Track = 'product' | 'fde';
export type StudyPath = 'full-stack' | Track | 'both';

export interface ModuleSummary {
  id: string;
  title: string;
  hours: number;
  /** Only for the modules of an exit; the rest are for everybody. */
  track?: Track;
  /** False when the module is planned in the roadmap but has no content yet. */
  available: boolean;
  description?: string;
  /** Absent when the module has no practice project yet. */
  project?: ProjectSummary;
  /** Existing code to understand, fix and change. It does not prove the module: that is the project. */
  workshop?: ProjectSummary;
  /** Graded by the learner, so without tests. */
  challenge?: ProjectSummary;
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

/** How much a path needs a skill. */
export type SkillLevel = 'core' | 'helpful' | 'none';

/** One row of the table of docs/SECTOR.md. Compiled to /content/competencias.json. */
export interface Skill {
  id: string;
  title: string;
  levels: Record<'full-stack' | Track, SkillLevel>;
  /** Ids of the modules where it is learnt and proved. */
  modules: string[];
}

/** A document of docs/ that is also read in the app. Compiled to /content/guias.json. */
export interface Guide {
  id: string;
  title: string;
  summary: string;
  html: string;
}

/** A page that can be searched. Compiled to /content/busqueda.json. */
export interface SearchEntry {
  /** Relative to <base href>. */
  path: string;
  title: string;
  module: string;
  /** Plain text of the page. */
  text: string;
}

/** An outage, a client with an ambiguous request, or the change of an agent with hidden faults. */
export type SimulationKind = 'incident' | 'client' | 'change';

/** What there is to look at: a log, a table, some notes. Plain text. */
export interface Exhibit {
  title: string;
  text: string;
}

export interface SimulationStep {
  /** What has happened since the last answer, as HTML. */
  intro?: string;
  exhibits: Exhibit[];
  question: Question;
}

/** A case of real work, decided without help. All of them are compiled to /content/simulacros.json. */
export interface Simulation {
  id: string;
  kind: SimulationKind;
  title: string;
  minutes: number;
  /** Modules that are better learnt before. */
  modules: { id: string; title: string }[];
  /** HTML, like `debrief`. */
  situation: string;
  steps: SimulationStep[];
  debrief: string;
  /** What to read again. */
  lessons: { module: string; lesson: string; title: string }[];
}

export interface InterviewCriterion {
  text: string;
  /** Where it is learnt. */
  module: { id: string; title: string; available: boolean };
}

export interface InterviewRound {
  title: string;
  minutes: number;
  /** What the assistant has to do. */
  ask: string;
  criteria: InterviewCriterion[];
}

/** Script for practising with the learner's own assistant. Compiled to /content/entrevistas.json. */
export interface Interview {
  path: 'full-stack' | Track;
  title: string;
  summary: string;
  rounds: InterviewRound[];
}
