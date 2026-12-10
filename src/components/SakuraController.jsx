import { useEffect, useRef } from 'react';
import { SakuraRain } from 'sakura-rain';
import { isMobileDevice } from '../utils/webgl';

const SECTION_THEMES = {
  sky: {
    enabled: true,
    count: 48,
    wind: 0.28,
    speed: 0.78,
    colors: ['#FFB4C8', '#FF98B4', '#FFF2F6', '#E5C4F2'],
    opacity: [0.62, 0.94],
  },
  sunset: {
    enabled: true,
    count: 42,
    wind: 0.34,
    speed: 0.72,
    colors: ['#FFA88C', '#FF8DA8', '#FFE4C9', '#D6B8F2'],
    opacity: [0.58, 0.9],
  },
  garden: {
    enabled: true,
    count: 50,
    wind: 0.24,
    speed: 0.76,
    colors: ['#FFB4C8', '#FFF2F6', '#D6B8F2', '#FFC0A6'],
    opacity: [0.62, 0.94],
  },
  icecream: {
    enabled: true,
    count: 32,
    wind: 0.2,
    speed: 0.68,
    colors: ['#FFB4C8', '#FFF5E9', '#A9D8F5'],
    opacity: [0.52, 0.85],
  },
  moonlight: {
    enabled: true,
    count: 30,
    wind: 0.16,
    speed: 0.58,
    colors: ['#E9EAFB', '#C9B9E8', '#F8C8DC'],
    opacity: [0.46, 0.78],
  },
  letter: {
    // Disabled on the reading section to preserve crisp legibility
    enabled: false,
    count: 0,
    wind: 0.1,
    speed: 0.5,
    colors: ['#ECAFC3', '#FFF5E9'],
    opacity: [0.2, 0.4],
  },
  final: {
    enabled: true,
    count: 46,
    wind: 0.22,
    speed: 0.74,
    colors: ['#FFB4C8', '#FFF2F6', '#FFB99E', '#C9B9E8'],
    opacity: [0.6, 0.92],
  },
};

export default function SakuraController({ activeSection = 'sky', userEnabled = true, zIndex = 35 }) {
  const rainRef = useRef(null);

  useEffect(() => {
    const mobile = isMobileDevice();
    const theme = SECTION_THEMES[activeSection] || SECTION_THEMES.sky;

    if (!rainRef.current) {
      rainRef.current = new SakuraRain({
        count: mobile ? Math.round(theme.count * 0.55) : theme.count,
        speed: theme.speed,
        wind: theme.wind,
        size: mobile ? [10, 19] : [12, 23],
        colors: theme.colors,
        opacity: theme.opacity,
        zIndex,
        interactive: !mobile,
        respectReducedMotion: true,
        autoStart: userEnabled && theme.enabled,
      });
    }

    return () => {
      if (rainRef.current) {
        rainRef.current.destroy();
        rainRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const rain = rainRef.current;
    if (!rain) return;

    const mobile = isMobileDevice();
    const theme = SECTION_THEMES[activeSection] || SECTION_THEMES.sky;
    const shouldRun = userEnabled && theme.enabled;

    if (!shouldRun) {
      rain.stop();
      return;
    }

    rain.update({
      count: mobile ? Math.round(theme.count * 0.55) : theme.count,
      speed: theme.speed,
      wind: theme.wind,
      colors: theme.colors,
      opacity: theme.opacity,
      zIndex,
      interactive: !mobile,
    });

    if (!rain.isRunning) {
      rain.start();
    }
  }, [activeSection, userEnabled, zIndex]);

  return null;
}
