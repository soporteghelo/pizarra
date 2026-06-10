import { useEffect, useState } from 'react';
import clsx from 'clsx';
import type { View } from '../services/api';
import { Play, Pause, SkipForward, SkipBack, AlertCircle, RefreshCw, Loader2 } from 'lucide-react';

interface ViewerProps {
  views: View[];
  currentView: View | null;
  currentIndex: number;
  isPaused: boolean;
  timeLeft: number;
  onNext: () => void;
  onPrev: () => void;
  onTogglePause: () => void;
  onSelect: (index: number) => void;
}

export function Viewer({
  views,
  currentView,
  currentIndex,
  isPaused,
  timeLeft,
  onNext,
  onPrev,
  onTogglePause,
  onSelect,
}: ViewerProps) {
  const [iframeErrors, setIframeErrors] = useState<Record<string, boolean>>({});
  const [iframeLoaded, setIframeLoaded] = useState<Record<string, boolean>>({});
  const [refreshKeys, setRefreshKeys] = useState<Record<string, number>>({});

  // Atajos de teclado: ← → para navegar, espacio para pausar
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (e.key === 'ArrowRight') {
        onNext();
      } else if (e.key === 'ArrowLeft') {
        onPrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        onTogglePause();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onNext, onPrev, onTogglePause]);

  const handleError = (id: string) => {
    setIframeErrors((prev) => ({ ...prev, [id]: true }));
  };

  const handleRefresh = () => {
    if (!currentView) return;

    setIframeErrors((prev) => ({ ...prev, [currentView.id]: false }));
    // Cambiar la key fuerza el remontaje del iframe
    setRefreshKeys((prev) => ({
      ...prev,
      [currentView.id]: (prev[currentView.id] || 0) + 1,
    }));
  };

  if (views.length === 0 || !currentView) {
    return (
      <div className="viewer-section">
        <div className="viewer-empty">
          <AlertCircle size={40} />
          <p>No hay vistas configuradas para mostrar.</p>
        </div>
      </div>
    );
  }

  const totalTime = currentView.tiempo || 60;
  const progress = Math.min(100, Math.max(0, ((totalTime - timeLeft) / totalTime) * 100));

  return (
    <div className="viewer-section">
      <header className="viewer-header">
        <span className="view-counter" title="Vista actual">
          {currentIndex + 1}/{views.length}
        </span>
        <h1 className="view-title">{currentView.nombre}</h1>
        <button
          onClick={handleRefresh}
          className="icon-btn"
          title="Recargar vista actual"
          aria-label="Recargar vista actual"
        >
          <RefreshCw size={18} />
        </button>
      </header>

      <div className="viewer-stage">
        <div
          className={clsx('rotation-progress', isPaused && 'paused')}
          style={{ width: `${progress}%` }}
          role="progressbar"
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
        />

        {views.map((view) => {
          const isActive = view.id === currentView.id;
          const hasError = iframeErrors[view.id];
          const refreshKey = refreshKeys[view.id] || 0;
          const frameKey = `${view.id}-${refreshKey}`;
          const isLoaded = iframeLoaded[frameKey];

          return (
            <div key={view.id} className={clsx('view-frame', isActive && 'active')}>
              {!hasError ? (
                <>
                  {!isLoaded && (
                    <div className="iframe-loading">
                      <Loader2 className="loading-spinner" size={36} />
                      <span>Cargando {view.nombre}…</span>
                    </div>
                  )}
                  <iframe
                    key={frameKey}
                    src={view.url}
                    className="iframe-container"
                    title={view.nombre}
                    sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                    onLoad={() => setIframeLoaded((prev) => ({ ...prev, [frameKey]: true }))}
                    onError={() => handleError(view.id)}
                  />
                </>
              ) : (
                <div className="error-view">
                  <AlertCircle className="error-icon" size={56} />
                  <h2>Error al cargar la página</h2>
                  <p>
                    La URL {view.url} no puede ser mostrada. Es posible que el sitio bloquee su
                    visualización en iframes (política de seguridad).
                  </p>
                  <button className="primary-btn" onClick={handleRefresh}>
                    <RefreshCw size={16} /> Reintentar
                  </button>
                </div>
              )}
            </div>
          );
        })}

        <div className="viewer-controls">
          <button className="control-btn" onClick={onPrev} aria-label="Vista anterior">
            <SkipBack size={20} />
          </button>

          <button
            className="control-btn control-btn-main"
            onClick={onTogglePause}
            aria-label={isPaused ? 'Reanudar rotación' : 'Pausar rotación'}
          >
            {isPaused ? <Play size={22} /> : <Pause size={22} />}
          </button>

          <button className="control-btn" onClick={onNext} aria-label="Vista siguiente">
            <SkipForward size={20} />
          </button>

          <div className="view-dots" role="tablist" aria-label="Vistas disponibles">
            {views.map((view, i) => (
              <button
                key={view.id}
                className={clsx('view-dot', i === currentIndex && 'active')}
                onClick={() => onSelect(i)}
                title={view.nombre}
                aria-label={`Ir a ${view.nombre}`}
              />
            ))}
          </div>

          <div className="time-indicator" title="Tiempo restante">
            {isPaused ? <Pause size={12} /> : null}
            {timeLeft}s
          </div>
        </div>
      </div>
    </div>
  );
}
