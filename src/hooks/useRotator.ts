import { useState, useEffect, useCallback } from 'react';
import type { View } from '../services/api';

const DEFAULT_TIME = 60;

function viewTime(view?: View) {
  return view?.tiempo || DEFAULT_TIME;
}

export function useRotator(views: View[]) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  // 0 significa "sin iniciar": se muestra y cuenta como el tiempo completo de la vista
  const [timeLeft, setTimeLeft] = useState(0);

  // Índice derivado, a salvo de que la lista se reduzca al refrescar datos
  const safeIndex = views.length > 0 ? Math.min(currentIndex, views.length - 1) : 0;
  const currentView = views[safeIndex] || null;

  // Actividad del usuario reinicia la cuenta regresiva
  useEffect(() => {
    if (views.length === 0) return;

    const resetTimer = () => setTimeLeft(viewTime(views[safeIndex]));

    const handleBlur = () => {
      // Si el usuario hizo clic dentro del iframe, la ventana principal pierde el foco
      if (document.activeElement?.tagName === 'IFRAME') {
        resetTimer();
      }
    };

    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('click', resetTimer);
    window.addEventListener('touchstart', resetTimer);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('click', resetTimer);
      window.removeEventListener('touchstart', resetTimer);
      window.removeEventListener('blur', handleBlur);
    };
  }, [safeIndex, views]);

  // Cuenta regresiva y rotación automática
  useEffect(() => {
    if (views.length === 0 || isPaused) return;

    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        const remaining = prev > 0 ? prev : viewTime(views[safeIndex]);
        if (remaining <= 1) {
          const nextIdx = (safeIndex + 1) % views.length;
          setCurrentIndex(nextIdx);
          return viewTime(views[nextIdx]);
        }
        return remaining - 1;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [safeIndex, views, isPaused]);

  const goToView = useCallback(
    (index: number) => {
      if (index < 0 || index >= views.length) return;
      setCurrentIndex(index);
      setTimeLeft(viewTime(views[index]));
    },
    [views]
  );

  const nextView = useCallback(() => {
    if (views.length === 0) return;
    goToView((safeIndex + 1) % views.length);
  }, [views.length, safeIndex, goToView]);

  const prevView = useCallback(() => {
    if (views.length === 0) return;
    goToView((safeIndex - 1 + views.length) % views.length);
  }, [views.length, safeIndex, goToView]);

  const togglePause = useCallback(() => setIsPaused((p) => !p), []);

  return {
    currentView,
    currentIndex: safeIndex,
    isPaused,
    timeLeft: timeLeft > 0 ? timeLeft : viewTime(currentView ?? undefined),
    nextView,
    prevView,
    togglePause,
    goToView,
  };
}
