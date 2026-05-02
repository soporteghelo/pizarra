import { useState } from 'react';
import type { CalendarEvent } from '../services/api';
import { EventModal } from './EventModal';
import clsx from 'clsx';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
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
  isValid
} from 'date-fns';
import { es } from 'date-fns/locale';

interface CalendarWidgetProps {
  events: CalendarEvent[];
}

export function CalendarWidget({ events }: CalendarWidgetProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 0 }); // Domingo
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });

  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const weekDays = ['DOM.', 'LUN.', 'MAR.', 'MIÉ.', 'JUE.', 'VIE.', 'SÁB.'];

  // Helper para obtener eventos de un día específico
  const parseEventDate = (dateStr: string) => {
    // Si viene en formato ISO (ej. "2026-05-22T05:00:00.000Z")
    if (dateStr.includes('T')) {
      return parseISO(dateStr);
    }
    // Si viene en formato "D/M/YYYY" o "DD/MM/YYYY" de Google Sheets
    const parsed = parse(dateStr, 'd/M/yyyy', new Date());
    if (isValid(parsed)) return parsed;
    
    // Fallback
    return new Date(dateStr);
  };

  const getEventsForDay = (day: Date) => {
    return events.filter(event => {
      const eventDate = parseEventDate(event.fecha_inicio);
      return isSameDay(eventDate, day);
    });
  };

  return (
    <div className="calendar-section" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Cabecera del Calendario */}
      <div className="calendar-header" style={{ padding: '16px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', textTransform: 'capitalize' }}>
            <CalendarIcon size={20} />
            {format(currentDate, 'MMMM yyyy', { locale: es })}
          </h2>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={prevMonth} className="control-btn" style={{ background: 'var(--bg-card)' }}>
              <ChevronLeft size={20} />
            </button>
            <button onClick={nextMonth} className="control-btn" style={{ background: 'var(--bg-card)' }}>
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Cuadrícula del Calendario */}
      <div className="calendar-grid-container" style={{ flex: 1, padding: '16px', overflowY: 'auto' }}>
        
        {/* Días de la semana */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', marginBottom: '8px' }}>
          {weekDays.map(day => (
            <div key={day} style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              {day}
            </div>
          ))}
        </div>

        {/* Días del mes */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', gridAutoRows: 'minmax(60px, auto)' }}>
          {calendarDays.map((day, idx) => {
            const dayEvents = getEventsForDay(day);
            const isCurrentMonth = isSameMonth(day, monthStart);
            const isToday = isSameDay(day, new Date());

            return (
              <div 
                key={idx} 
                className="calendar-day-cell"
                style={{
                  background: isCurrentMonth ? 'var(--bg-card)' : 'rgba(0,0,0,0.2)',
                  border: isToday ? '1px solid var(--accent)' : '1px solid var(--border-light)',
                  opacity: isCurrentMonth ? 1 : 0.5,
                  borderRadius: '6px',
                  padding: '4px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                  minHeight: '60px'
                }}
              >
                <div style={{ 
                  fontSize: '0.8rem', 
                  fontWeight: isToday ? 'bold' : 'normal',
                  color: isToday ? 'var(--accent)' : 'inherit',
                  textAlign: 'right'
                }}>
                  {format(day, 'd')}
                </div>
                
                {/* Eventos */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', flex: 1, overflowY: 'auto' }}>
                  {dayEvents.map(event => (
                    <div 
                      key={event.id}
                      onClick={() => setSelectedEvent(event)}
                      title={event.titulo}
                      className={clsx('status-badge-' + event.estado)}
                      style={{
                        fontSize: '0.65rem',
                        padding: '2px 4px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        background: event.estado === 'pendiente' ? 'rgba(251, 191, 36, 0.2)' : 
                                    event.estado === 'cumplido' ? 'rgba(34, 197, 94, 0.2)' : 
                                    'rgba(239, 68, 68, 0.2)',
                        color: event.estado === 'pendiente' ? 'var(--status-pending)' : 
                               event.estado === 'cumplido' ? 'var(--status-completed)' : 
                               'var(--status-overdue)',
                        borderLeft: `2px solid ${
                               event.estado === 'pendiente' ? 'var(--status-pending)' : 
                               event.estado === 'cumplido' ? 'var(--status-completed)' : 
                               'var(--status-overdue)'}`
                      }}
                    >
                      {event.titulo}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {selectedEvent && (
        <EventModal 
          event={selectedEvent} 
          onClose={() => setSelectedEvent(null)} 
        />
      )}
    </div>
  );
}
