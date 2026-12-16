import { createContext, ReactNode, useContext, useState } from "react";
import { useColorScheme } from "react-native";

// Color sets for the two modes
export const lightColors = {
  background: "#ffffff",
  card: "#ffffff",
  text: "#111111",
  subtext: "#666666",
  border: "#dddddd",
  primary: "#2563eb",
  danger: "#dc2626",
  highlight: "#eef2ff",
};

export const darkColors = {
  background: "#121212",
  card: "#1e1e1e",
  text: "#f5f5f5",
  subtext: "#a3a3a3",
  border: "#333333",
  primary: "#60a5fa",
  danger: "#f87171",
  highlight: "#1e293b",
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
