import { useState } from 'react';
import type { CalendarEvent } from '../services/api';
import { EventModal } from './EventModal';
import clsx from 'clsx';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock } from 'lucide-react';
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  parseISO,
  parse,
  isValid,
} from 'date-fns';
import { es } from 'date-fns/locale';

interface CalendarWidgetProps {
  events: CalendarEvent[];
}

const MAX_CHIPS_PER_DAY = 2;
const MAX_DOTS_PER_DAY = 3;

function parseEventDate(dateStr: string) {
  // Si viene en formato ISO (ej. "2026-05-22T05:00:00.000Z")
  if (dateStr.includes('T')) {
    return parseISO(dateStr);
  }
  // Si viene en formato "D/M/YYYY" o "DD/MM/YYYY" de Google Sheets
  const parsed = parse(dateStr, 'd/M/yyyy', new Date());
  if (isValid(parsed)) return parsed;

  // Fallback
  return new Date(dateStr);
}

export function CalendarWidget({ events }: CalendarWidgetProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(new Date());
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const goToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDay(today);
  };

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 0 }); // Domingo
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });

  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const weekDays = ['DO', 'LU', 'MA', 'MI', 'JU', 'VI', 'SÁ'];

  const getEventsForDay = (day: Date) =>
    events
      .filter((event) => isSameDay(parseEventDate(event.fecha_inicio), day))
      .sort((a, b) => (a.hora_inicio || '').localeCompare(b.hora_inicio || ''));

  const selectDay = (day: Date) => {
    setSelectedDay(day);
    // Si toca un día de otro mes, navegar a ese mes
    if (!isSameMonth(day, monthStart)) {
      setCurrentDate(day);
    }
  };

  const selectedDayEvents = getEventsForDay(selectedDay);

  return (
    <div className="calendar-section">
      <header className="calendar-header">
        <h2 className="calendar-title">
          <CalendarIcon size={20} />
          {format(currentDate, 'MMMM yyyy', { locale: es })}
        </h2>
        <div className="calendar-nav">
          <button className="today-btn" onClick={goToday}>
            Hoy
          </button>
          <button className="icon-btn" onClick={prevMonth} aria-label="Mes anterior">
            <ChevronLeft size={20} />
          </button>
          <button className="icon-btn" onClick={nextMonth} aria-label="Mes siguiente">
            <ChevronRight size={20} />
          </button>
        </div>
      </header>

      <div className="calendar-body">
        <div className="calendar-weekdays">
          {weekDays.map((day) => (
            <div key={day} className="weekday-label">
              {day}
            </div>
          ))}
        </div>

        <div className="calendar-grid">
          {calendarDays.map((day, idx) => {
            const dayEvents = getEventsForDay(day);
            const isCurrentMonth = isSameMonth(day, monthStart);
            const isToday = isSameDay(day, new Date());
            const isSelected = isSameDay(day, selectedDay);
            const extraChips = dayEvents.length - MAX_CHIPS_PER_DAY;

            return (
              <button
                key={idx}
                className={clsx(
                  'calendar-day-cell',
                  !isCurrentMonth && 'outside-month',
                  isToday && 'today',
                  isSelected && 'selected'
                )}
                onClick={() => selectDay(day)}
                aria-label={format(day, "d 'de' MMMM", { locale: es })}
              >
                <span className="day-number">{format(day, 'd')}</span>

                {/* Chips con título (pantallas grandes) */}
                <span className="day-chips">
                  {dayEvents.slice(0, MAX_CHIPS_PER_DAY).map((event) => (
                    <span
                      key={event.id}
                      className={clsx('event-chip', `chip-${event.estado}`)}
                      title={event.titulo}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedDay(day);
                        setSelectedEvent(event);
                      }}
                    >
                      {event.titulo}
                    </span>
                  ))}
                  {extraChips > 0 && <span className="event-chip chip-more">+{extraChips} más</span>}
                </span>

                {/* Puntos de color (pantallas pequeñas) */}
                <span className="day-dots">
                  {dayEvents.slice(0, MAX_DOTS_PER_DAY).map((event) => (
                    <span key={event.id} className={clsx('event-dot', `dot-${event.estado}`)} />
                  ))}
                </span>
              </button>
            );
          })}
        </div>

        <div className="day-events-panel">
          <h3 className="day-events-title">
            {format(selectedDay, "EEEE d 'de' MMMM", { locale: es })}
          </h3>

          {selectedDayEvents.length === 0 ? (
            <p className="day-events-empty">Sin eventos para este día.</p>
          ) : (
            <ul className="day-events-list">
              {selectedDayEvents.map((event) => (
                <li key={event.id}>
                  <button
                    className={clsx('event-card', `status-${event.estado}`)}
                    onClick={() => setSelectedEvent(event)}
                  >
                    <span className="event-card-title">{event.titulo}</span>
                    <span className="event-card-meta">
                      {event.hora_inicio && (
                        <span className="event-card-time">
                          <Clock size={12} /> {event.hora_inicio}
                        </span>
                      )}
                      <span className={clsx('event-status', `status-badge-${event.estado}`)}>
                        {event.estado.charAt(0).toUpperCase() + event.estado.slice(1)}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {selectedEvent && <EventModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />}
    </div>
  );
}
