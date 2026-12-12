import { useState, useEffect } from 'react';

function getFormattedDateTime() {
  const now = new Date();
  return {
    time: now.toLocaleTimeString(),
    date: now.toLocaleDateString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
  };
}

/**
 * Returns live local time and date, updating every second.
 */
export function useDateTime() {
  const [dateTime, setDateTime] = useState(getFormattedDateTime);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setDateTime(getFormattedDateTime());
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  return dateTime;
}
