import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Button, FlatList, StyleSheet, Text, View } from "react-native";
import { getScores, Score } from "../db/database";

export default function Result() {
  const router = useRouter();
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
    <View style={styles.container}>
      {score !== undefined && (
        <View style={styles.box}>
          <Text style={styles.label}>Your score</Text>
          <Text style={styles.big}>
            {score} / {total}
          </Text>
        </View>
      )}

      <Text style={styles.heading}>Score history</Text>
      <FlatList
        data={history}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={
          <Text style={styles.empty}>No quizzes played yet.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text>{new Date(item.date).toLocaleString()}</Text>
            <Text style={styles.rowScore}>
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
  box: {
    alignItems: "center",
    padding: 20,
    borderRadius: 12,
    backgroundColor: "#eef2ff",
  },
  label: { color: "#555" },
  big: { fontSize: 40, fontWeight: "700" },
  heading: { fontSize: 18, fontWeight: "600", marginTop: 8 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  rowScore: { fontWeight: "600" },
  empty: { color: "#666", marginTop: 10 },
});
