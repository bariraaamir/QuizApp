import { Ionicons } from "@expo/vector-icons";
import { Stack, useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { fetchTriviaQuestions } from "../api";
import AppButton from "../components/AppButton";
import Logo from "../components/Logo";
import {
  addQuestionsIfNew,
  deleteQuestion,
  getQuestions,
  Question,
  searchQuestions,
} from "../db/database";
import { shadow, useTheme } from "../theme";

export default function Home() {
  const router = useRouter();
  const { colors, isDark, toggle } = useTheme();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [search, setSearch] = useState("");
  const [importing, setImporting] = useState(false); // true while downloading

  // Load all questions, or only the ones matching the search text
  const loadQuestions = useCallback(async () => {
    const data = search.trim()
      ? await searchQuestions(search.trim())
      : await getQuestions();
    setQuestions(data);
  }, [search]);

  // Reload the list whenever this screen comes into focus (e.g. after adding or editing)
  useFocusEffect(
    useCallback(() => {
      loadQuestions();
    }, [loadQuestions]),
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

  // Download questions from the API and save them in one transaction, skipping duplicates
  const onImport = async () => {
    if (importing) return; // ignore extra taps while an import is running
    setImporting(true);
    try {
      const imported = await fetchTriviaQuestions();
      const added = await addQuestionsIfNew(imported);
      await loadQuestions();
      Alert.alert(
        "Import complete",
        added > 0
          ? `${added} new question(s) were added.`
          : "No new questions. These were already imported.",
      );
    } catch (e: any) {
      // Shows a friendly message, for example when there is no internet
      Alert.alert(
        "Import failed",
        e?.message ?? "Something went wrong. Check your internet connection.",
      );
    } finally {
      setImporting(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Logo as the header title, and the dark mode toggle on the right */}
      <Stack.Screen
        options={{
          title: "Quiz App",
          headerTitle: () => <Logo />,
          headerRight: () => (
            <Pressable onPress={toggle} hitSlop={10}>
              <Ionicons
                name={isDark ? "sunny" : "moon"}
                size={22}
                color={colors.text}
              />
            </Pressable>
          ),
        }}
      />

      {/* Top banner with the main action */}
      <View style={[styles.banner, { backgroundColor: colors.primary }]}>
        <Text style={styles.bannerTitle}>Ready for a quiz?</Text>
        <Text style={styles.bannerSub}>
          {questions.length} question(s) saved
        </Text>
        <AppButton
          title="Play Quiz"
          icon="play"
          variant="secondary"
          onPress={() => router.push("/play")}
          style={{ marginTop: 14 }}
        />
      </View>

      {/* Search bar */}
      <View
        style={[
          styles.searchBox,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Ionicons name="search" size={18} color={colors.subtext} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Search by question or category..."
          placeholderTextColor={colors.subtext}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Question list */}
      <FlatList
        data={questions}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingBottom: 8 }}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons
              name="help-circle-outline"
              size={48}
              color={colors.subtext}
            />
            <Text style={[styles.empty, { color: colors.subtext }]}>
              No questions found.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.card,
              shadow,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={{ flex: 1 }}>
              {item.category ? (
                <View
                  style={[styles.chip, { backgroundColor: colors.primarySoft }]}
                >
                  <Text style={[styles.chipText, { color: colors.primary }]}>
                    {item.category}
                  </Text>
                </View>
              ) : null}
              <Text style={[styles.q, { color: colors.text }]}>
                {item.text}
              </Text>
            </View>

            <View style={styles.actions}>
              <Pressable
                style={[
                  styles.iconBtn,
                  { backgroundColor: colors.primarySoft },
                ]}
                onPress={() =>
                  router.push({
                    pathname: "/edit",
                    params: { id: String(item.id) },
                  })
                }
              >
                <Ionicons
                  name="create-outline"
                  size={18}
                  color={colors.primary}
                />
              </Pressable>
              <Pressable
                style={[styles.iconBtn, { backgroundColor: colors.dangerSoft }]}
                onPress={() => onDelete(item.id!)}
              >
                <Ionicons
                  name="trash-outline"
                  size={18}
                  color={colors.danger}
                />
              </Pressable>
            </View>
          </View>
        )}
      />

      {/* Bottom buttons */}
      <View style={styles.bottomRow}>
        <AppButton
          title="Add"
          icon="add"
          onPress={() => router.push("/edit")}
          style={styles.flex}
        />
        <AppButton
          title={importing ? "Loading" : "Import"}
          icon="cloud-download-outline"
          variant="secondary"
          onPress={onImport}
          loading={importing}
          style={styles.flex}
        />
        <AppButton
          title="History"
          icon="time-outline"
          variant="secondary"
          onPress={() => router.push("/result")}
          style={styles.flex}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16, paddingBottom: 12 },
  banner: { borderRadius: 20, padding: 18, marginBottom: 14 },
  bannerTitle: { color: "#FFFFFF", fontSize: 22, fontWeight: "800" },
  bannerSub: { color: "#E0E7FF", marginTop: 4 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchInput: { flex: 1, paddingVertical: 12 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
  },
  chip: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    marginBottom: 6,
  },
  chipText: { fontSize: 12, fontWeight: "700" },
  q: { fontSize: 15, fontWeight: "600" },
  actions: { flexDirection: "row", gap: 8, marginLeft: 10 },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyBox: { alignItems: "center", marginTop: 40, gap: 8 },
  empty: { fontSize: 15 },
  bottomRow: { flexDirection: "row", gap: 10, paddingTop: 8 },
  flex: { flex: 1 },
});
