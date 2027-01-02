import { Injectable, inject, signal } from '@angular/core';
import { ActiveAccount } from '../account/active-account';
import { Delivery, isDelivery } from './evidence';

export const DELIVERIES_STORAGE_KEY = 'mi-academia:deliveries';

/** Last delivery of each exercise, by its key (exerciseKey). Kept on this device and apart for each account. */
@Injectable({ providedIn: 'root' })
export class DeliveriesService {
  private readonly key = [DELIVERIES_STORAGE_KEY, inject(ActiveAccount).current?.key].filter(Boolean).join(':');
  private readonly deliveries = signal<Record<string, Delivery>>(this.read());

  of(exercise: string): Delivery | undefined {
    return this.deliveries()[exercise];
  }

  all(): Record<string, Delivery> {
    return this.deliveries();
  }

  /** The newest of each exercise stays. */
  merge(other: Record<string, Delivery>): void {
    for (const [exercise, delivery] of Object.entries(other)) {
      if (delivery.on >= (this.of(exercise)?.on ?? '')) this.save(exercise, delivery);
    }
  }

  save(exercise: string, delivery: Delivery): void {
    this.deliveries.update((all) => ({ ...all, [exercise]: delivery }));
    try {
      localStorage.setItem(this.key, JSON.stringify(this.deliveries()));
    } catch {
      // Storage blocked (private mode): it lasts for this visit.
    }
  }

  private read(): Record<string, Delivery> {
    try {
      const all: unknown = JSON.parse(localStorage.getItem(this.key) ?? '{}');
      return Object.fromEntries(Object.entries(all ?? {}).filter((entry): entry is [string, Delivery] => isDelivery(entry[1])));
    } catch {
      return {};
    }
  }
}
