import { useEffect, useRef } from 'react';
import { SakuraRain } from 'sakura-rain';
import { isMobileDevice } from '../utils/webgl';

const SECTION_THEMES = {
  sky: {
    enabled: true,
    count: 26,
    wind: 0.25,
    speed: 0.72,
    colors: ['#F8FCFF', '#ECAFC3', '#E9EAFB', '#FFF5E9'],
    opacity: [0.45, 0.78],
  },
  sunset: {
    enabled: true,
    count: 24,
    wind: 0.3,
    speed: 0.68,
    colors: ['#FFB99E', '#ECAFC3', '#FFF5E9', '#C9B9E8'],
    opacity: [0.42, 0.74],
  },
  garden: {
    enabled: true,
    count: 28,
    wind: 0.22,
    speed: 0.75,
    colors: ['#ECAFC3', '#F8FCFF', '#C9B9E8', '#FFB99E'],
    opacity: [0.45, 0.78],
  },
  icecream: {
    enabled: true,
    count: 14,
    wind: 0.15,
    speed: 0.62,
    colors: ['#ECAFC3', '#FFF5E9', '#A9D8F5'],
    opacity: [0.35, 0.62],
  },
  moonlight: {
    enabled: true,
    count: 14,
    wind: 0.12,
    speed: 0.55,
    colors: ['#E9EAFB', '#C9B9E8', '#F8FCFF'],
    opacity: [0.28, 0.55],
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
    count: 30,
    wind: 0.2,
    speed: 0.7,
    colors: ['#F8FCFF', '#ECAFC3', '#FFB99E', '#C9B9E8'],
    opacity: [0.45, 0.78],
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
        size: mobile ? [9, 17] : [11, 21],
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
