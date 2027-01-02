import { TestBed } from '@angular/core/testing';
import { TODAY } from '../review/today';
import { DELIVERIES_STORAGE_KEY, DeliveriesService } from './deliveries.service';
import { DeliveryForm } from './delivery-form';

const url = 'https://github.com/ana/cuotas';

describe('DeliveryForm', () => {
  beforeEach(() => localStorage.removeItem(DELIVERIES_STORAGE_KEY));
  afterEach(() => localStorage.removeItem(DELIVERIES_STORAGE_KEY));

  const deliver = async (kind: 'proyecto' | 'reto', missing: number, link: string) => {
    TestBed.configureTestingModule({ providers: [{ provide: TODAY, useValue: () => '2027-02-03' }] });
    const fixture = TestBed.createComponent(DeliveryForm);
    fixture.componentRef.setInput('moduleId', 'java');
    fixture.componentRef.setInput('kind', kind);
    fixture.componentRef.setInput('missing', missing);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector('input')!.value = link;
    el.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await fixture.whenStable();
    return el;
  };
  const saved = () => TestBed.inject(DeliveriesService).all();

  it('closes a project with every objective and a public link', async () => {
    const el = await deliver('proyecto', 0, url);

    expect(saved()).toEqual({ java: { url, on: '2027-02-03', missing: 0 } });
    expect(el.querySelector('a')?.getAttribute('href')).toBe(url);
    expect(el.textContent).toContain('3/2/2027');
  });

  it('does not close a project with objectives to do, nor a link that is not one', async () => {
    expect((await deliver('proyecto', 2, url)).querySelector('.error')?.textContent).toContain('te faltan 2 objetivos');
    TestBed.resetTestingModule();
    expect((await deliver('proyecto', 0, 'mi repo')).querySelector('.error')?.textContent).toContain('https://');
    expect(saved()).toEqual({});
  });

  it('closes a challenge as it is: what is missing is the result', async () => {
    const el = await deliver('reto', 1, url);

    expect(saved()['java/reto'].missing).toBe(1);
    expect(el.textContent).toContain('por reforzar');
  });
});
