import { useState } from 'react';
import type { View } from '../services/api';
import { Play, Pause, SkipForward, SkipBack, AlertCircle, RefreshCw } from 'lucide-react';

interface ViewerProps {
  views: View[];
  currentView: View | null;
  isPaused: boolean;
  timeLeft: number;
  onNext: () => void;
  onPrev: () => void;
  onTogglePause: () => void;
}

export function Viewer({ views, currentView, isPaused, timeLeft, onNext, onPrev, onTogglePause }: ViewerProps) {
  const [iframeErrors, setIframeErrors] = useState<Record<string, boolean>>({});
  const [refreshKeys, setRefreshKeys] = useState<Record<string, number>>({});

  const handleError = (id: string) => {
    setIframeErrors(prev => ({ ...prev, [id]: true }));
  };

  const handleRefresh = () => {
    if (!currentView) return;
    
    // Reset error if any
    setIframeErrors(prev => ({ ...prev, [currentView.id]: false }));
    // Update key to force iframe remount
    setRefreshKeys(prev => ({
      ...prev,
      [currentView.id]: (prev[currentView.id] || 0) + 1
    }));
  };

  if (views.length === 0 || !currentView) {
    return (
      <div className="viewer-section" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'var(--text-muted)' }}>No hay vistas configuradas para mostrar.</div>
      </div>
    );
  }

  return (
    <div className="viewer-section">
      <div className="view-title flex items-center gap-4">
        <span>{currentView.nombre}</span>
        <button 
          onClick={handleRefresh}
          className="text-gray-400 hover:text-white transition-colors"
          title="Recargar vista actual"
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
        >
          <RefreshCw size={18} />
        </button>
      </div>
      
      {views.map(view => {
        const isActive = view.id === currentView.id;
        const hasError = iframeErrors[view.id];
        const refreshKey = refreshKeys[view.id] || 0;

        return (
          <div 
            key={view.id} 
            style={{ 
              display: isActive ? 'block' : 'none', 
              width: '100%', 
              height: '100%' 
            }}
          >
            {!hasError ? (
              <iframe
                key={`${view.id}-${refreshKey}`}
                src={view.url}
                className="iframe-container"
                title={view.nombre}
                sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                onError={() => handleError(view.id)}
              />
            ) : (
              <div className="error-view">
                <AlertCircle className="error-icon" size={64} />
                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '8px' }}>Error al cargar la página</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>
                  La URL {view.url} no puede ser mostrada. 
                  Es posible que el sitio bloquee su visualización en iframes (política de seguridad).
                </p>
                <button 
                  onClick={handleRefresh}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: 'var(--accent)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <RefreshCw size={16} /> Reintentar
                </button>
              </div>
            )}
          </div>
        );
      })}

      <div className="viewer-controls">
        <button className="control-btn" onClick={onPrev} aria-label="Anterior">
          <SkipBack size={20} />
        </button>
        
        <button className="control-btn" onClick={onTogglePause} aria-label={isPaused ? "Reanudar" : "Pausar"}>
          {isPaused ? <Play size={24} /> : <Pause size={24} />}
        </button>
        
        <button className="control-btn" onClick={onNext} aria-label="Siguiente">
          <SkipForward size={20} />
        </button>
        
        <div className="time-indicator" style={{ marginLeft: '8px' }} title="Tiempo restante">
          {timeLeft}s
        </div>
      </div>
    </div>
  );
}
