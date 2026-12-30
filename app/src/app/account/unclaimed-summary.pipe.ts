import { Pipe, PipeTransform } from '@angular/core';
import type { UnclaimedSummary } from './unclaimed-progress.service';

/** "12 preguntas y 1 día de estudio". */
@Pipe({ name: 'unclaimedSummary' })
export class UnclaimedSummaryPipe implements PipeTransform {
  transform({ cards, days }: UnclaimedSummary): string {
    const parts = [
      ...(cards ? [`${cards} ${cards === 1 ? 'pregunta' : 'preguntas'}`] : []),
      ...(days ? [`${days} ${days === 1 ? 'día' : 'días'} de estudio`] : []),
    ];
    return parts.join(' y ');
  }
}
