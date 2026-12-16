import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { initDB } from "../db/database";
import { ThemeProvider, useTheme } from "../theme";

// Navigation stack that uses the theme colors
function AppStack() {
  const { colors, isDark } = useTheme();

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: "700" },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: "Quiz App" }} />
        <Stack.Screen name="edit" options={{ title: "Add / Edit Question" }} />
        <Stack.Screen name="play" options={{ title: "Play Quiz" }} />
        <Stack.Screen name="result" options={{ title: "Result" }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [ready, setReady] = useState(false);

  // Set up the database as soon as the app starts
  useEffect(() => {
    initDB().then(() => setReady(true));
  }, []);

  if (!ready) return null; // show nothing until the database is ready

  return (
    <ThemeProvider>
      <AppStack />
    </ThemeProvider>
  );
}
