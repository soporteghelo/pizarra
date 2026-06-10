import React from 'react';
import clsx from 'clsx';
import { MonitorPlay, CalendarDays } from 'lucide-react';

export type MobileTab = 'viewer' | 'calendar';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: MobileTab;
  onTabChange: (tab: MobileTab) => void;
}

export function Layout({ children, activeTab, onTabChange }: LayoutProps) {
  return (
    <div className={clsx('app-container', `tab-${activeTab}`)}>
      <div className="app-content">{children}</div>

      {/* Navegación inferior, visible solo en pantallas pequeñas */}
      <nav className="mobile-tabs" aria-label="Secciones">
        <button
          className={clsx('mobile-tab', activeTab === 'viewer' && 'active')}
          onClick={() => onTabChange('viewer')}
          aria-pressed={activeTab === 'viewer'}
        >
          <MonitorPlay size={20} />
          <span>Vistas</span>
        </button>
        <button
          className={clsx('mobile-tab', activeTab === 'calendar' && 'active')}
          onClick={() => onTabChange('calendar')}
          aria-pressed={activeTab === 'calendar'}
        >
          <CalendarDays size={20} />
          <span>Calendario</span>
        </button>
      </nav>
    </div>
  );
}
