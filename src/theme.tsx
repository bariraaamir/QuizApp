import { createContext, ReactNode, useContext, useState } from "react";
import { useColorScheme } from "react-native";

// Color sets for the two modes
export const lightColors = {
  background: "#F4F6FB",
  card: "#FFFFFF",
  input: "#FFFFFF",
  text: "#1F2937",
  subtext: "#6B7280",
  border: "#E5E7EB",
  primary: "#6366F1",
  primarySoft: "#EEF0FF",
  danger: "#EF4444",
  dangerSoft: "#FEE2E2",
  success: "#10B981",
};

export const darkColors = {
  background: "#0F1220",
  card: "#1A1E33",
  input: "#222740",
  text: "#F3F4F6",
  subtext: "#9CA3AF",
  border: "#2A2F4A",
  primary: "#818CF8",
  primarySoft: "#25295A",
  danger: "#F87171",
  dangerSoft: "#3B1D24",
  success: "#34D399",
};

// Soft shadow used on cards
export const shadow = {
  shadowColor: "#000000",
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
  const [isDark, setIsDark] = useState(system === "dark"); // start with the phone's setting

  return (
    <ThemeContext.Provider
      value={{
        isDark,
        colors: isDark ? darkColors : lightColors,
        toggle: () => setIsDark((d) => !d),
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

// Any screen calls this to get the current colors
export const useTheme = () => useContext(ThemeContext);
