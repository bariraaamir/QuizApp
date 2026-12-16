import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Button, FlatList, StyleSheet, Text, View } from "react-native";
import { getScores, Score } from "../db/database";
import { useTheme } from "../theme";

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

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {score !== undefined && (
        <View style={[styles.box, { backgroundColor: colors.highlight }]}>
          <Text style={{ color: colors.subtext }}>Your score</Text>
          <Text style={[styles.big, { color: colors.text }]}>
            {score} / {total}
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
          <Text style={[styles.empty, { color: colors.subtext }]}>
            No quizzes played yet.
          </Text>
        }
        renderItem={({ item }) => (
          <View style={[styles.row, { borderBottomColor: colors.border }]}>
            <Text style={{ color: colors.text }}>
              {new Date(item.date).toLocaleString()}
            </Text>
            <Text style={[styles.rowScore, { color: colors.text }]}>
              {item.score} / {item.total}
            </Text>
          </View>
        )}
      />

      <Button title="Back to Home" onPress={() => router.replace("/")} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 12 },
  box: { alignItems: "center", padding: 20, borderRadius: 12 },
  big: { fontSize: 40, fontWeight: "700" },
  heading: { fontSize: 18, fontWeight: "600", marginTop: 8 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  rowScore: { fontWeight: "600" },
  empty: { marginTop: 10 },
});
