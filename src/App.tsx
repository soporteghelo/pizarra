import { useEffect, useState } from 'react';
import { Layout } from './components/Layout';
import type { MobileTab } from './components/Layout';
import { Viewer } from './components/Viewer';
import { CalendarWidget } from './components/CalendarWidget';
import { fetchDashboardData } from './services/api';
import type { DashboardData } from './services/api';
import { useRotator } from './hooks/useRotator';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';

const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

function App() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeTab, setActiveTab] = useState<MobileTab>('viewer');

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = (isInitial: boolean) =>
      fetchDashboardData()
        .then((res) => {
          if (cancelled) return;
          setData(res);
          setError(false);
        })
        .catch((err) => {
          console.error('Error fetching data:', err);
          // Solo mostrar pantalla de error si no hay datos previos que mostrar
          if (!cancelled && isInitial) setError(true);
        })
        .finally(() => {
          if (!cancelled && isInitial) setLoading(false);
        });

    load(true);
    // Refrescar datos en segundo plano (vistas y eventos nuevos del Sheet)
    const id = window.setInterval(() => load(false), REFRESH_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [reloadKey]);

  const retry = () => {
    setLoading(true);
    setError(false);
    setReloadKey((k) => k + 1);
  };

  const {
    currentView,
    currentIndex,
    isPaused,
    timeLeft,
    nextView,
    prevView,
    togglePause,
    goToView,
  } = useRotator(data?.views || []);

  if (loading) {
    return (
      <div className="status-screen">
        <Loader2 className="loading-spinner" size={48} />
        <h2>Cargando vistas y calendario…</h2>
        <p>Conectando con Google Sheets</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="status-screen">
        <AlertCircle size={48} className="status-error-icon" />
        <h2>No se pudieron cargar los datos</h2>
        <p>Revisa tu conexión e inténtalo nuevamente.</p>
        <button className="primary-btn" onClick={retry}>
          <RefreshCw size={16} /> Reintentar
        </button>
      </div>
    );
  }

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      <Viewer
        views={data?.views || []}
        currentView={currentView}
        currentIndex={currentIndex}
        isPaused={isPaused}
        timeLeft={timeLeft}
        onNext={nextView}
        onPrev={prevView}
        onTogglePause={togglePause}
        onSelect={goToView}
      />
      <CalendarWidget events={data?.events || []} />
    </Layout>
  );
}

export default App;
