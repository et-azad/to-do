import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCountdown } from './use-countdown';

describe('useCountdown', () => {
  let onExpireCallback: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    onExpireCallback = vi.fn();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  describe('countdown calculation', () => {
    it('should calculate days, hours, minutes, seconds correctly', () => {
      const futureDate = new Date(Date.now() + 3 * 86400000 + 5 * 3600000 + 30 * 60000 + 45000).toISOString();
      const { result } = renderHook(() => useCountdown(futureDate, onExpireCallback));

      expect(result.current.days).toBe(3);
      expect(result.current.hours).toBe(5);
      expect(result.current.minutes).toBe(30);
      expect(result.current.seconds).toBe(45);
      expect(result.current.isExpired).toBe(false);
      expect(result.current.totalSeconds).toBe(3 * 86400 + 5 * 3600 + 30 * 60 + 45);
    });

    it('should calculate single unit correctly', () => {
      const futureDate = new Date(Date.now() + 45000).toISOString();
      const { result } = renderHook(() => useCountdown(futureDate, onExpireCallback));

      expect(result.current.days).toBe(0);
      expect(result.current.hours).toBe(0);
      expect(result.current.minutes).toBe(0);
      expect(result.current.seconds).toBe(45);
      expect(result.current.isExpired).toBe(false);
    });

    it('should handle exactly one day', () => {
      const futureDate = new Date(Date.now() + 86400000).toISOString();
      const { result } = renderHook(() => useCountdown(futureDate, onExpireCallback));

      expect(result.current.days).toBe(1);
      expect(result.current.hours).toBe(0);
      expect(result.current.minutes).toBe(0);
      expect(result.current.seconds).toBe(0);
    });

    it('should update countdown every second', async () => {
      const futureDate = new Date(Date.now() + 100000).toISOString();
      const { result } = renderHook(() => useCountdown(futureDate, onExpireCallback));

      const initialSeconds = result.current.seconds;

      act(() => {
        vi.advanceTimersByTime(1000);
      });

      expect(result.current.seconds).toBe(initialSeconds - 1);
    });
  });

  describe('expiry callback', () => {
    it('should fire onExpire callback exactly once when countdown reaches zero', () => {
      const pastDate = new Date(Date.now() - 1000).toISOString();
      renderHook(() => useCountdown(pastDate, onExpireCallback));

      // With fake timers and a past date, should fire immediately on initial call
      expect(onExpireCallback).toHaveBeenCalledTimes(1);
    });

    it('should not fire onExpire callback when countdown is in future', () => {
      const futureDate = new Date(Date.now() + 10000).toISOString();
      renderHook(() => useCountdown(futureDate, onExpireCallback));

      expect(onExpireCallback).not.toHaveBeenCalled();
    });

    it('should fire onExpire exactly once when countdown reaches zero after ticking', () => {
      const futureDate = new Date(Date.now() + 2500).toISOString();
      const { result } = renderHook(() => useCountdown(futureDate, onExpireCallback));

      expect(result.current.isExpired).toBe(false);

      // Advance 2.5 seconds
      act(() => {
        vi.advanceTimersByTime(2500);
      });

      expect(result.current.isExpired).toBe(true);
      expect(onExpireCallback).toHaveBeenCalledTimes(1);

      // Advance more time - callback should not be called again
      act(() => {
        vi.advanceTimersByTime(2000);
      });

      expect(onExpireCallback).toHaveBeenCalledTimes(1);
    });

    it('should not call onExpire again if countdown is updated to a future date', () => {
      const pastDate = new Date(Date.now() - 1000).toISOString();
      const { rerender } = renderHook(
        ({ dueDate, onExpire }) => useCountdown(dueDate, onExpire),
        { initialProps: { dueDate: pastDate, onExpire: onExpireCallback } }
      );

      expect(onExpireCallback).toHaveBeenCalledTimes(1);

      // Update to a future date
      const futureDate = new Date(Date.now() + 10000).toISOString();
      rerender({ dueDate: futureDate, onExpire: onExpireCallback });

      // onExpire should still have been called only once
      expect(onExpireCallback).toHaveBeenCalledTimes(1);
    });
  });

  describe('null and invalid inputs', () => {
    it('should handle null dueDate gracefully', () => {
      const { result } = renderHook(() => useCountdown(null, onExpireCallback));

      expect(result.current.days).toBe(0);
      expect(result.current.hours).toBe(0);
      expect(result.current.minutes).toBe(0);
      expect(result.current.seconds).toBe(0);
      expect(result.current.isExpired).toBe(false);
      expect(result.current.totalSeconds).toBe(0);
    });

    it('should gracefully handle errors in date parsing', () => {
      // Invalid dates might not throw in date-fns but result in NaN or Invalid Date
      const { result } = renderHook(() => useCountdown('not-a-date-123', onExpireCallback));
      
      // The state should be a valid CountdownState object
      expect(typeof result.current.days).toBe('number');
      expect(typeof result.current.isExpired).toBe('boolean');
    });

    it('should handle empty string gracefully', () => {
      const { result } = renderHook(() => useCountdown('', onExpireCallback));

      expect(result.current.days).toBe(0);
      expect(result.current.hours).toBe(0);
      expect(result.current.minutes).toBe(0);
      expect(result.current.seconds).toBe(0);
      expect(result.current.isExpired).toBe(false);
    });
  });

  describe('backward compatibility', () => {
    it('should parse date-only string (YYYY-MM-DD)', () => {
      // Create a definitely future date (10 days from now)
      const futureDate = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);
      const dateOnlyString = futureDate.toISOString().split('T')[0]; // YYYY-MM-DD format

      const { result } = renderHook(() => useCountdown(dateOnlyString, onExpireCallback));

      // date-fns parseISO accepts date-only strings
      expect(result.current.isExpired).toBe(false);
      // Should have several days remaining (accounting for timezone nuances)
      expect(result.current.totalSeconds).toBeGreaterThan(24 * 60 * 60 * 5); // At least 5 days
    });

    it('should parse full ISO datetime string (YYYY-MM-DDTHH:mm:ss)', () => {
      const futureDate = new Date(Date.now() + 5 * 3600000 + 30 * 60000).toISOString();

      const { result } = renderHook(() => useCountdown(futureDate, onExpireCallback));

      expect(result.current.isExpired).toBe(false);
      expect(result.current.hours).toBe(5);
      expect(result.current.minutes).toBe(30);
    });
  });

  describe('expired state', () => {
    it('should return isExpired=true when dueDate is in the past', () => {
      const pastDate = new Date(Date.now() - 1000).toISOString();
      const { result } = renderHook(() => useCountdown(pastDate, onExpireCallback));

      expect(result.current.isExpired).toBe(true);
    });

    it('should return isExpired=false when dueDate is in the future', () => {
      const futureDate = new Date(Date.now() + 10000).toISOString();
      const { result } = renderHook(() => useCountdown(futureDate, onExpireCallback));

      expect(result.current.isExpired).toBe(false);
    });

    it('should have zero values when expired', () => {
      const pastDate = new Date(Date.now() - 1000).toISOString();
      const { result } = renderHook(() => useCountdown(pastDate, onExpireCallback));

      expect(result.current.days).toBe(0);
      expect(result.current.hours).toBe(0);
      expect(result.current.minutes).toBe(0);
      expect(result.current.seconds).toBe(0);
      expect(result.current.totalSeconds).toBe(0);
    });
  });

  describe('interval cleanup', () => {
    it('should clean up interval on unmount', () => {
      const clearIntervalSpy = vi.spyOn(global, 'clearInterval');
      const futureDate = new Date(Date.now() + 10000).toISOString();

      const { unmount } = renderHook(() => useCountdown(futureDate, onExpireCallback));

      unmount();

      expect(clearIntervalSpy).toHaveBeenCalled();
      clearIntervalSpy.mockRestore();
    });

    it('should not cause memory leaks with multiple re-renders', () => {
      const futureDate = new Date(Date.now() + 10000).toISOString();
      const { rerender } = renderHook(
        ({ dueDate }) => useCountdown(dueDate, onExpireCallback),
        { initialProps: { dueDate: futureDate } }
      );

      // Re-render multiple times
      for (let i = 0; i < 5; i++) {
        rerender({ dueDate: futureDate });
        act(() => {
          vi.advanceTimersByTime(100);
        });
      }

      expect(onExpireCallback).not.toHaveBeenCalled();
    });
  });

  describe('dependency updates', () => {
    it('should update countdown when dueDate changes', () => {
      const { result, rerender } = renderHook(
        ({ dueDate }) => useCountdown(dueDate, onExpireCallback),
        { initialProps: { dueDate: new Date(Date.now() + 100000).toISOString() } }
      );

      const firstTotalSeconds = result.current.totalSeconds;

      // Change to a different future date
      const newDueDate = new Date(Date.now() + 50000).toISOString();
      rerender({ dueDate: newDueDate });

      expect(result.current.totalSeconds).toBeLessThan(firstTotalSeconds);
    });

    it('should reset countdown when dueDate changes to null', () => {
      const futureDate = new Date(Date.now() + 10000).toISOString();
      const { result, rerender } = renderHook(
        ({ dueDate }) => useCountdown(dueDate, onExpireCallback),
        { initialProps: { dueDate: futureDate } }
      );

      expect(result.current.totalSeconds).toBeGreaterThan(0);

      rerender({ dueDate: null });

      expect(result.current.days).toBe(0);
      expect(result.current.hours).toBe(0);
      expect(result.current.minutes).toBe(0);
      expect(result.current.seconds).toBe(0);
      expect(result.current.isExpired).toBe(false);
    });

    it('should reset hasExpiredRef flag when dueDate changes', () => {
      const pastDate = new Date(Date.now() - 1000).toISOString();
      const { rerender } = renderHook(
        ({ dueDate }) => useCountdown(dueDate, onExpireCallback),
        { initialProps: { dueDate: pastDate } }
      );

      expect(onExpireCallback).toHaveBeenCalledTimes(1);

      // Change to a future date
      const futureDate = new Date(Date.now() + 10000).toISOString();
      rerender({ dueDate: futureDate });

      // onExpire should still have been called only once (flag was reset properly)
      expect(onExpireCallback).toHaveBeenCalledTimes(1);
    });
  });

  describe('CountdownState export', () => {
    it('should return a CountdownState object with all required properties', () => {
      const futureDate = new Date(Date.now() + 10000).toISOString();
      const { result } = renderHook(() => useCountdown(futureDate, onExpireCallback));

      expect(result.current).toHaveProperty('days');
      expect(result.current).toHaveProperty('hours');
      expect(result.current).toHaveProperty('minutes');
      expect(result.current).toHaveProperty('seconds');
      expect(result.current).toHaveProperty('isExpired');
      expect(result.current).toHaveProperty('totalSeconds');
    });
  });
});
