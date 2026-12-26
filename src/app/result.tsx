import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, FlatList, StyleSheet, Text, View } from "react-native";
import AppButton from "../components/AppButton";
import { clearScores, getScores, Score } from "../db/database";
import { shadow, useTheme } from "../theme";

export default function Result() {
  const router = useRouter();
  const { colors } = useTheme();
  // score and total are passed from the Play screen (missing when opened from Home)
  const { score, total } = useLocalSearchParams<{
    score?: string;
    total?: string;
  }>();
  const [history, setHistory] = useState<Score[]>([]);

  // Load the saved score history
  useFocusEffect(
    useCallback(() => {
      getScores().then(setHistory);
    }, []),
  );

  // Ask for confirmation, then delete the whole history
  const onClear = () => {
    Alert.alert("Clear history", "Delete all saved scores?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear",
        style: "destructive",
        onPress: async () => {
          await clearScores();
          setHistory([]); // empty the list on screen too
        },
      },
    ]);
  };

  // Work out the percentage and a message for the latest quiz
  const hasResult = score !== undefined && total !== undefined;
  const percent = hasResult
    ? Math.round((Number(score) / Number(total)) * 100)
    : 0;
  const message =
    percent >= 80
      ? "Excellent work!"
      : percent >= 50
        ? "Good job, keep going!"
        : "Keep practicing!";

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Score circle for the quiz that was just played */}
      {hasResult && (
        <View
          style={[
            styles.resultCard,
            shadow,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View
            style={[
              styles.circle,
              {
                borderColor: colors.primary,
                backgroundColor: colors.primarySoft,
              },
            ]}
          >
            <Text style={[styles.big, { color: colors.primary }]}>
              {score}/{total}
            </Text>
            <Text style={{ color: colors.subtext }}>{percent}%</Text>
          </View>
          <Text style={[styles.message, { color: colors.text }]}>
            {message}
          </Text>
        </View>
      )}

      <Text style={[styles.heading, { color: colors.text }]}>
        Score history
      </Text>
      <FlatList
        data={history}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={
          <Text style={{ color: colors.subtext, marginTop: 10 }}>
            No quizzes played yet.
          </Text>
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.row,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Ionicons name="trophy-outline" size={20} color={colors.primary} />
            <Text style={{ color: colors.text, flex: 1 }}>
              {new Date(item.date).toLocaleString()}
            </Text>
            <View
              style={[styles.pill, { backgroundColor: colors.primarySoft }]}
            >
              <Text style={{ color: colors.primary, fontWeight: "700" }}>
                {item.score}/{item.total}
              </Text>
            </View>
          </View>
        )}
      />

      {/* Main action: start a new quiz right away */}
      <AppButton
        title={hasResult ? "Play again" : "Play quiz"}
        icon="refresh"
        onPress={() => router.replace("/play")}
      />
      <View style={styles.bottomRow}>
        <AppButton
          title="Home"
          icon="home-outline"
          variant="secondary"
          onPress={() => router.replace("/")}
          style={styles.flex}
        />
        {/* Only show the clear button when there is something to clear */}
        {history.length > 0 && (
          <AppButton
            title="Clear history"
            icon="trash-outline"
            variant="secondary"
            onPress={onClear}
            style={styles.flex}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  resultCard: {
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 20,
    padding: 20,
    gap: 12,
  },
  circle: {
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  big: { fontSize: 32, fontWeight: "800" },
  message: { fontSize: 18, fontWeight: "700" },
  heading: { fontSize: 18, fontWeight: "700", marginTop: 4 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
  },
  pill: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  bottomRow: { flexDirection: "row", gap: 10 },
  flex: { flex: 1 },
});
