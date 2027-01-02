import { StudyPlan, isStudyPlan } from '../today/study-plan.service';
import { Delivery, isDelivery } from '../evidence/evidence';
import { PortfolioDraft, isPortfolioDraft } from '../portfolio/portfolio.service';
import { StudyPath } from '../content/content.model';
import { CardState, INTERVALS } from '../review/leitner';

/** Everything of the learner that cannot be worked out again. Results of tests are asked to GitHub. */
export interface Backup {
  app: 'mi-academia';
  version: 1;
  exportedAt: string;
  cards: CardState[];
  days: string[];
  /** Ids of the objectives ticked by hand, by module. */
  objectives: Record<string, string[]>;
  repos: Record<string, string>;
  path: StudyPath;
  /** Missing in the first copies. */
  plan?: StudyPlan;
  deliveries?: Record<string, Delivery>;
  portfolio?: PortfolioDraft;
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isDay = (value: unknown): value is string =>
  typeof value === 'string' && DAY.test(value) && !Number.isNaN(Date.parse(value));
const isStrings = (value: unknown): value is string[] => Array.isArray(value) && value.every((v) => typeof v === 'string');

function isCard(value: unknown): value is CardState {
  if (!isRecord(value)) return false;
  const { questionId, box, due, updatedAt } = value;
  return (
    typeof questionId === 'string' &&
    Number.isInteger(box) &&
    (box as number) >= 1 &&
    (box as number) <= INTERVALS.length &&
    isDay(due) &&
    (updatedAt === undefined || (typeof updatedAt === 'string' && !Number.isNaN(Date.parse(updatedAt))))
  );
}

/** All or nothing: undefined if any part is not valid, so a damaged file never leaves half the progress in. */
export function parseBackup(text: string): Backup | undefined {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return undefined;
  }
  if (!isRecord(data) || data['app'] !== 'mi-academia' || data['version'] !== 1) return undefined;
  const { cards, days, objectives, repos, path, plan, deliveries, portfolio, exportedAt } = data;
  const valid =
    typeof exportedAt === 'string' &&
    Array.isArray(cards) &&
    cards.every(isCard) &&
    Array.isArray(days) &&
    days.every(isDay) &&
    isRecord(objectives) &&
    Object.values(objectives).every(isStrings) &&
    isRecord(repos) &&
    isStrings(Object.values(repos)) &&
    ['full-stack', 'product', 'fde', 'both'].includes(path as string) &&
    (portfolio === undefined || isPortfolioDraft(portfolio)) &&
    (plan === undefined || isStudyPlan(plan)) &&
    (deliveries === undefined || (isRecord(deliveries) && Object.values(deliveries).every(isDelivery)));
  return valid ? (data as unknown as Backup) : undefined;
}
