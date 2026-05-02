import { useState, useEffect, useRef } from 'react';
import type { View } from '../services/api';

export function useRotator(views: View[]) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (views.length === 0) return;
    
    // Al cambiar la vista, reiniciar el tiempo al tiempo configurado o 60s por defecto
    const initialTime = views[currentIndex]?.tiempo || 60;
    setTimeLeft(initialTime);
  }, [currentIndex, views]);

  useEffect(() => {
    if (views.length === 0) return;

    const resetTimer = () => {
      const initialTime = views[currentIndex]?.tiempo || 60;
      setTimeLeft(initialTime);
    };

    const handleBlur = () => {
      // Si el usuario hizo clic dentro del iframe, la ventana principal pierde el foco
      if (document.activeElement?.tagName === 'IFRAME') {
        resetTimer();
      }
    };

    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('keydown', resetTimer);
    window.addEventListener('click', resetTimer);
    window.addEventListener('touchstart', resetTimer);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('keydown', resetTimer);
      window.removeEventListener('click', resetTimer);
      window.removeEventListener('touchstart', resetTimer);
      window.removeEventListener('blur', handleBlur);
    };
  }, [currentIndex, views]);

  useEffect(() => {
    if (views.length === 0 || isPaused) {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
      return;
    }

    timerRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setCurrentIndex((prevIndex) => (prevIndex + 1) % views.length);
          return 0; // Se reinicia en el otro useEffect
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, [currentIndex, views, isPaused]);

  const nextView = () => {
    setCurrentIndex((prev) => (prev + 1) % views.length);
  };

  const prevView = () => {
    setCurrentIndex((prev) => (prev - 1 + views.length) % views.length);
  };

  const togglePause = () => setIsPaused(!isPaused);

  return {
    currentView: views[currentIndex] || null,
    currentIndex,
    isPaused,
    timeLeft,
    nextView,
    prevView,
    togglePause,
  };
}
