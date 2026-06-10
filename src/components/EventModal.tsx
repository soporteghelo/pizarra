import { useEffect } from 'react';
import type { CalendarEvent } from '../services/api';
import { X, Calendar as CalendarIcon, Clock, User, AlignLeft } from 'lucide-react';
import clsx from 'clsx';

interface EventModalProps {
  event: CalendarEvent;
  onClose: () => void;
}

export function EventModal({ event, onClose }: EventModalProps) {
  // Bloquear scroll de fondo y cerrar con Escape
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  const formatDate = (dateStr: string) => {
    // Si ya viene formateado de sheets o no es ISO, lo mostramos tal cual
    if (!dateStr.includes('T')) return dateStr;

    return new Date(dateStr).toLocaleString('es-ES', {
      dateStyle: 'medium',
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={event.titulo}
      >
        <button className="modal-close" onClick={onClose} aria-label="Cerrar">
          <X size={22} />
        </button>

        <span className={clsx('event-status', `status-badge-${event.estado}`)}>
          {event.estado.charAt(0).toUpperCase() + event.estado.slice(1)}
        </span>

        <h2 className="modal-title">{event.titulo}</h2>

        <div className="modal-detail">
          <div className="detail-row">
            <span className="detail-label">
              <AlignLeft size={14} /> Descripción
            </span>
            <span className="detail-value">{event.descripcion || 'Sin descripción.'}</span>
          </div>

          <div className="detail-grid">
            <div className="detail-row">
              <span className="detail-label">
                <CalendarIcon size={14} /> Inicio
              </span>
              <span className="detail-value">{formatDate(event.fecha_inicio)}</span>
            </div>

            <div className="detail-row">
              <span className="detail-label">
                <Clock size={14} /> Hora
              </span>
              <span className="detail-value">{event.hora_inicio || '—'}</span>
            </div>
          </div>

          {event.responsable && (
            <div className="detail-row">
              <span className="detail-label">
                <User size={14} /> Responsable
              </span>
              <span className="detail-value">{event.responsable}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
