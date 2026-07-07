import { useEffect, useRef, useState } from "react";
import { parseISO, differenceInSeconds } from "date-fns";

export interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
  totalSeconds: number;
}

/**
 * useCountdown hook
 * Manages a live countdown timer for a given due date/time.
 * Fires onExpire callback exactly once when countdown reaches zero.
 * Handles both ISO datetime strings (YYYY-MM-DDTHH:mm:ss) and date-only strings (YYYY-MM-DD).
 *
 * @param dueDate ISO datetime string or null
 * @param onExpire Callback fired once when countdown hits zero
 * @returns CountdownState with days, hours, minutes, seconds, isExpired, totalSeconds
 */
export function useCountdown(
  dueDate: string | null,
  onExpire: () => void
): CountdownState {
  const [countdown, setCountdown] = useState<CountdownState>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false,
    totalSeconds: 0,
  });

  const hasExpiredRef = useRef(false);

  useEffect(() => {
    const updateCountdown = () => {
      if (!dueDate) {
        setCountdown({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isExpired: false,
          totalSeconds: 0,
        });
        hasExpiredRef.current = false;
        return;
      }

      try {
        // Parse the due date — handle both ISO datetime and date-only strings
        const dueDateTime = parseISO(dueDate);
        const now = new Date();
        const totalSecs = differenceInSeconds(dueDateTime, now);

        if (totalSecs <= 0) {
          setCountdown({
            days: 0,
            hours: 0,
            minutes: 0,
            seconds: 0,
            isExpired: true,
            totalSeconds: 0,
          });

          // Fire onExpire exactly once
          if (!hasExpiredRef.current) {
            hasExpiredRef.current = true;
            onExpire();
          }
        } else {
          // Calculate days, hours, minutes, seconds
          const days = Math.floor(totalSecs / 86400);
          const remaining = totalSecs % 86400;
          const hours = Math.floor(remaining / 3600);
          const remainingMins = remaining % 3600;
          const minutes = Math.floor(remainingMins / 60);
          const seconds = remainingMins % 60;

          setCountdown({
            days,
            hours,
            minutes,
            seconds,
            isExpired: false,
            totalSeconds: totalSecs,
          });
        }
      } catch {
        // Invalid date string
        setCountdown({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isExpired: false,
          totalSeconds: 0,
        });
      }
    };

    // Initial update
    updateCountdown();

    // Set up interval to update every second
    const interval = setInterval(updateCountdown, 1000);

    // Cleanup
    return () => clearInterval(interval);
  }, [dueDate, onExpire]);

  return countdown;
}
