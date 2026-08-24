import { describe, expect, it, vi } from 'vitest';
import { createSingleFlight } from './singleFlight';

describe('createSingleFlight', () => {
  it('compartilha UMA execução enquanto está pendente', async () => {
    let resolve!: (value: number) => void;
    const fn = vi.fn(() => new Promise<number>((r) => (resolve = r)));
    const sf = createSingleFlight(fn);

    const p1 = sf();
    const p2 = sf();
    const p3 = sf();

    expect(fn).toHaveBeenCalledTimes(1);
    resolve(42);
    await expect(Promise.all([p1, p2, p3])).resolves.toEqual([42, 42, 42]);
  });

  it('permite nova execução depois de resolver', async () => {
    const fn = vi.fn(() => Promise.resolve('x'));
    const sf = createSingleFlight(fn);

    await sf();
    await sf();

    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('limpa o estado mesmo em rejeição', async () => {
    const fn = vi.fn(() => Promise.reject(new Error('boom')));
    const sf = createSingleFlight(fn);

    await expect(sf()).rejects.toThrow('boom');
    await expect(sf()).rejects.toThrow('boom');
    expect(fn).toHaveBeenCalledTimes(2);
  });
});
