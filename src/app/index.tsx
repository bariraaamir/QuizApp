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
import { useTheme } from "../theme";

export default function Home() {
  const router = useRouter();
  const { colors, isDark, toggle } = useTheme();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [search, setSearch] = useState("");

  // Reload the list whenever this screen comes into focus (e.g. after adding or editing)
  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        const data = search.trim()
          ? await searchQuestions(search.trim())
          : await getQuestions();
        setQuestions(data);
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
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <TextInput
        style={[
          styles.search,
          {
            borderColor: colors.border,
            color: colors.text,
            backgroundColor: colors.card,
          },
        ]}
        placeholder="Search by question or category..."
        placeholderTextColor={colors.subtext}
        value={search}
        onChangeText={setSearch}
      />

      <FlatList
        data={questions}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: colors.subtext }]}>
            No questions found.
          </Text>
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.card,
              { borderColor: colors.border, backgroundColor: colors.card },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.q, { color: colors.text }]}>
                {item.text}
              </Text>
              {item.category ? (
                <Text style={[styles.cat, { color: colors.subtext }]}>
                  {item.category}
                </Text>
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
              <Text style={[styles.action, { color: colors.primary }]}>
                Edit
              </Text>
            </Pressable>
            <Pressable onPress={() => onDelete(item.id!)}>
              <Text style={[styles.action, { color: colors.danger }]}>
                Delete
              </Text>
            </Pressable>
          </View>
        )}
      />

      <View style={styles.buttons}>
        <Button title="Add Question" onPress={() => router.push("/edit")} />
        <Button title="Play Quiz" onPress={() => router.push("/play")} />
        <Button title="Score History" onPress={() => router.push("/result")} />
        <Button
          title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          onPress={toggle}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  search: { borderWidth: 1, borderRadius: 8, padding: 10, marginBottom: 12 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  q: { fontSize: 16, fontWeight: "600" },
  cat: { marginTop: 2 },
  action: { fontWeight: "600", padding: 6 },
  empty: { textAlign: "center", marginTop: 30 },
  buttons: { gap: 8, paddingTop: 8 },
});
