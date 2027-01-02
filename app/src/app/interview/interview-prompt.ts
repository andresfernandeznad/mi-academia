import { toText } from '../ask/ask-prompt';
import { Interview } from '../content/content.model';

export interface InterviewContext {
  interview: Interview;
  /** Of the project to defend. */
  title: string;
  /** Guide of the project, without its objectives. */
  html: string;
  objectives: string[];
  /** Repository of the learner. */
  url?: string;
  /** What they wrote about their decisions. */
  notes?: string;
}

/** The learner's own assistant plays the interviewer. Rules first, and the long text last. */
export function interviewPrompt({ interview, title, html, objectives, url, notes }: InterviewContext): string {
  const rounds = interview.rounds.map((round, i) =>
    [`${i + 1}. ${round.title} (${round.minutes} min)`, round.ask, 'Criterios:', ...round.criteria.map((c) => `- ${c.text}`)].join('\n'),
  );
  return [
    `Hazme una entrevista técnica de práctica, en español, para un puesto de ${interview.title}. Voy a defender mi proyecto «${title}».`,
    [
      'Reglas:',
      'Una pregunta cada vez, y espera mi respuesta. Repregunta si es vaga o si no dice por qué.',
      'Basa las preguntas en mi proyecto, no en teoría general. Si te falta un dato, pregúntamelo en lugar de inventarlo.',
      'Durante la entrevista no me corrijas, no me des pistas ni me digas si voy bien.',
      'Sigue las rondas en orden y avisa al cambiar de ronda.',
      'Al terminar, repasa los criterios uno a uno: di «sí» o «no» y cita la frase mía en la que te apoyas. Si no hay frase, es «no». Si un criterio no se puede aplicar a mi proyecto, di «no aplica» y por qué. No suavices el resultado.',
      'No me des una nota global ni digas si me contratarían: no puedes saberlo.',
    ].join('\n- '),
    `Rondas:\n\n${rounds.join('\n\n')}`,
    ...(url ? [`Mi repositorio: ${url}. Si no puedes abrirlo, dilo y pídeme que pegue lo que necesites.`] : []),
    ...(notes?.trim() ? [`Lo que he escrito sobre el proyecto:\n\n${notes.trim()}`] : []),
    `Lo que pedía el proyecto:\n\n${toText(html)}\n\nObjetivos:\n${objectives.map((objective) => `- ${objective}`).join('\n')}`,
    'Empieza con la primera pregunta.',
  ].join('\n\n');
}
