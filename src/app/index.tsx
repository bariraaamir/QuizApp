import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  Button,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  deleteQuestion,
  getQuestions,
  Question,
  searchQuestions,
} from "../db/database";

export default function Home() {
  const router = useRouter();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [search, setSearch] = useState("");
  const [debug, setDebug] = useState("Loading..."); // temporary debug message

  // Reload the list whenever this screen comes into focus (e.g. after adding or editing)
  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        try {
          const data = search.trim()
            ? await searchQuestions(search.trim())
            : await getQuestions();
          setQuestions(data);
          setDebug(`Loaded ${data.length} question(s) from the database`);
        } catch (e: any) {
          setDebug(`ERROR: ${e?.message ?? String(e)}`);
        }
      };
      load();
    }, [search]),
  );

  // Ask for confirmation before deleting
  const onDelete = (id: number) => {
    Alert.alert(
      "Delete question",
      "Are you sure you want to delete this question?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteQuestion(id);
            setQuestions((prev) => prev.filter((q) => q.id !== id)); // remove it from the list too
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        placeholder="Search by question or category..."
        value={search}
        onChangeText={setSearch}
      />

      <Text style={styles.debug}>{debug}</Text>

      <FlatList
        data={questions}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={
          <Text style={styles.empty}>No questions found.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.q}>{item.text}</Text>
              {item.category ? (
                <Text style={styles.cat}>{item.category}</Text>
              ) : null}
            </View>
            <Pressable
              onPress={() =>
                router.push({
                  pathname: "/edit",
                  params: { id: String(item.id) },
                })
              }
            >
              <Text style={styles.edit}>Edit</Text>
            </Pressable>
            <Pressable onPress={() => onDelete(item.id!)}>
              <Text style={styles.del}>Delete</Text>
            </Pressable>
          </View>
        )}
      />

      <View style={styles.buttons}>
        <Button title="Add Question" onPress={() => router.push("/edit")} />
        <Button title="Play Quiz" onPress={() => router.push("/play")} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  search: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  debug: { color: "#2563eb", marginBottom: 8 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  q: { fontSize: 16, fontWeight: "600" },
  cat: { color: "#666", marginTop: 2 },
  edit: { color: "#2563eb", fontWeight: "600", padding: 6 },
  del: { color: "red", fontWeight: "600", padding: 6 },
  empty: { textAlign: "center", marginTop: 30, color: "#666" },
  buttons: { gap: 8, paddingTop: 8 },
});
