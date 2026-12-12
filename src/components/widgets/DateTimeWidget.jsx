import { useDateTime } from '../../hooks/useDateTime';
import './DateTimeWidget.css';

export function DateTimeWidget() {
  const { time, date } = useDateTime();

  return (
    <div className="datetime-widget">
      <div className="datetime-time">{time}</div>
      <div className="datetime-date">{date}</div>
    </div>
  );
}
