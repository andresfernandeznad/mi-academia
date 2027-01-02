import { Injectable, inject } from '@angular/core';
import { ModuleSummary } from '../content/content.model';
import { exerciseKey } from '../exercises/exercise-key';
import { ProjectStatusService } from '../project-status/project-status.service';
import { ReviewService } from '../review/review.service';
import { DeliveriesService } from './deliveries.service';
import { Challenge, Delivery, challengeOf } from './evidence';

export interface ModuleEvidence {
  /** `tests`: the original tests passed. `delivery`: published, and graded by the learner. */
  proof?: 'tests' | 'delivery';
  delivery?: Delivery;
  /** Only if the module has one and is passed. */
  challenge?: Challenge;
}

/** What the learner can show of each module. Reads signals, so templates stay up to date. */
@Injectable({ providedIn: 'root' })
export class EvidenceService {
  private readonly status = inject(ProjectStatusService);
  private readonly deliveries = inject(DeliveriesService);
  private readonly reviews = inject(ReviewService);

  of(module: ModuleSummary): ModuleEvidence {
    const tests = module.project?.tests;
    const delivery = module.project && !tests ? this.deliveries.of(exerciseKey(module.id, 'proyecto')) : undefined;
    const passedOn = tests ? this.status.passedOn(tests) : delivery?.on;
    return {
      ...(passedOn && { proof: tests ? 'tests' : 'delivery' }),
      ...(delivery && { delivery }),
      challenge: module.challenge && challengeOf(passedOn, this.deliveries.of(exerciseKey(module.id, 'reto')), this.reviews.today()),
    };
  }
}
