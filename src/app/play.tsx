import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import AppButton from "../components/AppButton";
import { getQuestions, Question, saveScore } from "../db/database";
import { shadow, useTheme } from "../theme";
import { shuffle } from "../utils";

export default function Play() {
  const router = useRouter();
  const { colors } = useTheme();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0); // current question number
  const [selected, setSelected] = useState<number | null>(null); // chosen option
  const [score, setScore] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [finishing, setFinishing] = useState(false); // true while the final score is being saved

  // Load the questions in random order every time the screen opens
  useFocusEffect(
    useCallback(() => {
      getQuestions().then((data) => {
        setQuestions(shuffle(data));
        setIndex(0);
        setSelected(null);
        setScore(0);
        setError("");
        setFinishing(false);
        setLoaded(true);
      });
    }, []),
  );

  if (!loaded) return null;

  // No questions yet: tell the user what to do
  if (questions.length === 0) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Ionicons name="help-circle-outline" size={64} color={colors.subtext} />
        <Text style={[styles.empty, { color: colors.text }]}>
          There are no questions yet. Add some questions first.
        </Text>
        <AppButton
          title="Add Question"
          icon="add"
          onPress={() => router.replace("/edit")}
        />
      </View>
    );
  }

  const q = questions[index];
  const total = questions.length;
  const percent = Math.round(((index + 1) / total) * 100);

  // Keep the original index of each option so we can compare with correctIndex.
  // Empty options (option 3 and 4 are optional) are skipped.
  const options = [q.option1, q.option2, q.option3, q.option4]
    .map((label, i) => ({ label, i }))
    .filter((o) => o.label && o.label.trim() !== "");

  const onNext = async () => {
    if (finishing) return; // ignore extra taps while the score is being saved

    // Validation: an answer must be selected
    if (selected === null) {
      setError("Please select an answer.");
      return;
    }
    setError("");

    const newScore = score + (selected === q.correctIndex ? 1 : 0);

    if (index === total - 1) {
      // Last question: save the score once and open the result screen
      setFinishing(true);
      try {
        await saveScore(newScore, total);
        router.replace({
          pathname: "/result",
          params: { score: String(newScore), total: String(total) },
        });
      } catch {
        setFinishing(false);
        setError("Could not save your score. Please try again.");
      }
    } else {
      setScore(newScore);
      setIndex(index + 1);
      setSelected(null);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Progress bar */}
      <View style={styles.progressRow}>
        <Text style={{ color: colors.subtext, fontWeight: "600" }}>
          Question {index + 1} of {total}
        </Text>
        {q.category ? (
          <Text style={{ color: colors.primary, fontWeight: "700" }}>
            {q.category}
          </Text>
        ) : null}
      </View>
      <View style={[styles.track, { backgroundColor: colors.border }]}>
        <View
          style={[
            styles.fill,
            {
              backgroundColor: colors.primary,
              width: `${percent}%` as `${number}%`,
            },
          ]}
        />
      </View>

      {/* Question card */}
      <View
        style={[
          styles.questionCard,
          shadow,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.question, { color: colors.text }]}>{q.text}</Text>
      </View>

      {/* Answer options */}
      {options.map((o, pos) => {
        const isSelected = selected === o.i;
        return (
          <Pressable
            key={o.i}
            onPress={() => setSelected(o.i)}
            style={[
              styles.option,
              { borderColor: colors.border, backgroundColor: colors.card },
              isSelected && {
                borderColor: colors.primary,
                backgroundColor: colors.primarySoft,
              },
            ]}
          >
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: isSelected
                    ? colors.primary
                    : colors.primarySoft,
                },
              ]}
            >
              <Text
                style={{
                  color: isSelected ? "#FFFFFF" : colors.primary,
                  fontWeight: "700",
                }}
              >
                {String.fromCharCode(65 + pos)}
              </Text>
            </View>
            <Text style={[styles.optionText, { color: colors.text }]}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}

      {error ? (
        <Text style={{ color: colors.danger, fontWeight: "600" }}>{error}</Text>
      ) : null}

      <View style={{ flex: 1 }} />
      <AppButton
        title={index === total - 1 ? "Finish" : "Next"}
        icon={index === total - 1 ? "checkmark-done" : "arrow-forward"}
        onPress={onNext}
        loading={finishing}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 14,
  },
  empty: { textAlign: "center", fontSize: 16 },
  progressRow: { flexDirection: "row", justifyContent: "space-between" },
  track: { height: 8, borderRadius: 4, overflow: "hidden" },
  fill: { height: 8, borderRadius: 4 },
  questionCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 20,
    marginVertical: 6,
  },
  question: { fontSize: 20, fontWeight: "700", lineHeight: 28 },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 2,
    borderRadius: 14,
    padding: 12,
  },
  badge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  optionText: { flex: 1, fontSize: 16, fontWeight: "500" },
});
