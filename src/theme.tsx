import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { getSetting, setSetting } from './db/database';

// Color sets for the two modes
export const lightColors = {
  background: '#F5F6FB',
  card: '#FFFFFF',
  input: '#FFFFFF',
  text: '#14183A',
  subtext: '#5F6488',
  border: '#E1E4F2',
  primary: '#3D5AFE',
  primarySoft: '#E6EAFF',
  danger: '#E5484D',
  dangerSoft: '#FDE7E8',
  success: '#12A87E',
  successSoft: '#DDF6EE',
  accent: '#FFC933',
  accentSoft: '#FFF4D1',
};

export const darkColors = {
  background: '#0E1230',
  card: '#181D45',
  input: '#1F2552',
  text: '#F4F5FF',
  subtext: '#A3A9D6',
  border: '#2B3270',
  primary: '#5A74FF',
  primarySoft: '#262E6B',
  danger: '#FF7A7F',
  dangerSoft: '#432032',
  success: '#3DD9A8',
  successSoft: '#12372F',
  accent: '#FFD24D',
  accentSoft: '#3B3414',
};

// Soft shadow used on cards
export const shadow = {
  shadowColor: '#000000',
  shadowOpacity: 0.08,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 2 },
  elevation: 3,
};

type ThemeContextType = {
  isDark: boolean;
  colors: typeof lightColors;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeContextType>({
  isDark: false,
  colors: lightColors,
  toggle: () => {},
});

// Wraps the whole app and shares the current theme with every screen
export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme(); // the phone's own setting
  const [isDark, setIsDark] = useState(system === 'dark');
  const [loaded, setLoaded] = useState(false); // true once the saved choice has been checked

  // Load the saved choice once. If nothing was saved, keep the phone's setting.
  useEffect(() => {
    getSetting('theme')
      .then((saved) => {
        if (saved) setIsDark(saved === 'dark');
      })
      .catch(() => {}) // if reading fails, just use the phone's setting
      .finally(() => setLoaded(true));
  }, []);

  // Flip the theme and save the new choice
  const toggle = () => {
    const next = !isDark;
    setIsDark(next);
    setSetting('theme', next ? 'dark' : 'light').catch(() => {});
  };

  if (!loaded) return null; // avoid a flash of the wrong theme

  return (
    <ThemeContext.Provider value={{ isDark, colors: isDark ? darkColors : lightColors, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

// Any screen calls this to get the current colors
export const useTheme = () => useContext(ThemeContext);