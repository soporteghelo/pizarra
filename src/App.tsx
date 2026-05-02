import { useEffect, useState } from 'react';
import { Layout } from './components/Layout';
import { Viewer } from './components/Viewer';
import { CalendarWidget } from './components/CalendarWidget';
import { fetchDashboardData } from './services/api';
import type { DashboardData } from './services/api';
import { useRotator } from './hooks/useRotator';
import { Loader2 } from 'lucide-react';

function App() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Cargar datos iniciales
    fetchDashboardData()
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching data:', err);
        setLoading(false);
      });
  }, []);

  const {
    currentView,
    isPaused,
    timeLeft,
    nextView,
    prevView,
    togglePause,
  } = useRotator(data?.views || []);

  if (loading) {
    return (
      <div className="app-container" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Loader2 className="loading-spinner" size={48} style={{ marginBottom: '16px' }} />
          <h2 style={{ fontSize: '1.25rem' }}>Cargando vistas y calendario...</h2>
        </div>
      </div>
    );
  }

  return (
    <Layout>
      <Viewer 
        views={data?.views || []}
        currentView={currentView}
        isPaused={isPaused}
        timeLeft={timeLeft}
        onNext={nextView}
        onPrev={prevView}
        onTogglePause={togglePause}
      />
      <CalendarWidget events={data?.events || []} />
    </Layout>
  );
}

export default App;
