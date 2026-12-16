import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import { initDB } from "../db/database";

export default function RootLayout() {
  const [ready, setReady] = useState(false);

  // App khulte hi database tayyar karo
  useEffect(() => {
    initDB().then(() => setReady(true));
  }, []);

  if (!ready) return null; // DB tayyar hone tak kuch mat dikhao

  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Quiz App" }} />
      <Stack.Screen name="edit" options={{ title: "Add / Edit Question" }} />
      <Stack.Screen name="play" options={{ title: "Play Quiz" }} />
      <Stack.Screen name="result" options={{ title: "Result" }} />
    </Stack>
  );
}
