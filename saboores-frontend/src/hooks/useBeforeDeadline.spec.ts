import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useBeforeDeadline } from './useBeforeDeadline';

const NOW = new Date('2026-01-01T12:00:00.000Z');

function inMinutes(minutes: number): string {
  return new Date(NOW.getTime() + minutes * 60_000).toISOString();
}

describe('useBeforeDeadline', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('é true enquanto o prazo não venceu', () => {
    const { result } = renderHook(() => useBeforeDeadline(inMinutes(10)));
    expect(result.current).toBe(true);
  });

  it('vira false sozinho quando o prazo vence, sem novo render externo', () => {
    const { result } = renderHook(() => useBeforeDeadline(inMinutes(10)));
    expect(result.current).toBe(true);

    act(() => {
      vi.advanceTimersByTime(10 * 60_000);
    });

    expect(result.current).toBe(false);
  });

  it('é false para prazo já vencido', () => {
    const { result } = renderHook(() => useBeforeDeadline(inMinutes(-1)));
    expect(result.current).toBe(false);
  });

  it('é false sem prazo ou com data inválida', () => {
    expect(renderHook(() => useBeforeDeadline(null)).result.current).toBe(false);
    expect(renderHook(() => useBeforeDeadline(undefined)).result.current).toBe(false);
    expect(renderHook(() => useBeforeDeadline('nao-e-data')).result.current).toBe(false);
  });
});
