import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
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
  const [checked, setChecked] = useState(false); // true after "Check answer" is tapped
  const [score, setScore] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [finishing, setFinishing] = useState(false); // true while the final score is being saved
  const [progress] = useState(() => new Animated.Value(0)); // animated bar, from 0 to 1

  // Load the questions in random order every time the screen opens
  useFocusEffect(
    useCallback(() => {
      getQuestions().then((data) => {
        setQuestions(shuffle(data));
        setIndex(0);
        setSelected(null);
        setChecked(false);
        setScore(0);
        setError("");
        setFinishing(false);
        setLoaded(true);
      });
    }, []),
  );

  // Slide the progress bar when the question changes
  useEffect(() => {
    if (questions.length === 0) return;
    Animated.timing(progress, {
      toValue: (index + 1) / questions.length,
      duration: 300,
      useNativeDriver: false, // width cannot use the native driver
    }).start();
  }, [index, questions.length, progress]);

  if (!loaded) return null;

  // No questions yet: tell the user what to do
  if (questions.length === 0) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Ionicons name="help-circle-outline" size={64} color={colors.subtext} />
        <Text style={[styles.emptyTitle, { color: colors.text }]}>
          No questions yet
        </Text>
        <Text style={[styles.emptyText, { color: colors.subtext }]}>
          Add your own questions, or import some from the Home screen, then come
          back to play.
        </Text>
        <AppButton
          title="Add a question"
          icon="add"
          onPress={() => router.replace("/edit")}
        />
      </View>
    );
  }

  const q = questions[index];
  const total = questions.length;
  const isLast = index === total - 1;
  const allOptions = [q.option1, q.option2, q.option3, q.option4];

  // Keep the original index of each option so we can compare with correctIndex.
  // Empty options (option 3 and 4 are optional) are skipped.
  const options = allOptions
    .map((label, i) => ({ label, i }))
    .filter((o) => o.label && o.label.trim() !== "");

  const wasCorrect = selected === q.correctIndex;

  // One button does two jobs: first it checks the answer, then it moves on
  const onAction = async () => {
    if (finishing) return; // ignore extra taps while the score is being saved

    // Step 1: check the answer (validation: an answer must be selected)
    if (!checked) {
      if (selected === null) {
        setError("Please select an answer.");
        return;
      }
      setError("");
      if (wasCorrect) setScore((s) => s + 1);
      setChecked(true);
      return;
    }

    // Step 2: go to the next question, or finish the quiz
    if (isLast) {
      setFinishing(true);
      try {
        await saveScore(score, total);
        router.replace({
          pathname: "/result",
          params: { score: String(score), total: String(total) },
        });
      } catch {
        setFinishing(false);
        setError("Could not save your score. Please try again.");
      }
    } else {
      setIndex(index + 1);
      setSelected(null);
      setChecked(false);
    }
  };

  const buttonTitle = !checked
    ? "Check answer"
    : isLast
      ? "Finish quiz"
      : "Next question";
  const buttonIcon = !checked ? "checkmark" : isLast ? "flag" : "arrow-forward";

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Progress and running score */}
      <View style={styles.progressRow}>
        <Text style={[styles.meta, { color: colors.subtext }]}>
          Question {index + 1} of {total}
        </Text>
        <View
          style={[styles.scorePill, { backgroundColor: colors.accentSoft }]}
        >
          <Ionicons name="star" size={14} color={colors.accent} />
          <Text style={[styles.scoreText, { color: colors.text }]}>
            {score}
          </Text>
        </View>
      </View>
      <View style={[styles.track, { backgroundColor: colors.border }]}>
        <Animated.View
          style={[
            styles.fill,
            {
              backgroundColor: colors.primary,
              width: progress.interpolate({
                inputRange: [0, 1],
                outputRange: ["0%", "100%"],
              }),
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
        {q.category ? (
          <View style={[styles.chip, { backgroundColor: colors.primarySoft }]}>
            <Text style={[styles.chipText, { color: colors.primary }]}>
              {q.category}
            </Text>
          </View>
        ) : null}
        <Text style={[styles.question, { color: colors.text }]}>{q.text}</Text>
      </View>

      {/* Answer options */}
      {options.map((o, pos) => {
        const isSelected = selected === o.i;
        const isCorrectOption = o.i === q.correctIndex;
        const showCorrect = checked && isCorrectOption;
        const showWrong = checked && isSelected && !isCorrectOption;
        const dimmed = checked && !showCorrect && !showWrong;

        // Colors change depending on the state of this option
        let borderColor = colors.border;
        let background = colors.card;
        let badgeBackground = colors.primarySoft;
        let badgeText = colors.primary;
        if (isSelected && !checked) {
          borderColor = colors.primary;
          background = colors.primarySoft;
          badgeBackground = colors.primary;
          badgeText = "#FFFFFF";
        }
        if (showCorrect) {
          borderColor = colors.success;
          background = colors.successSoft;
          badgeBackground = colors.success;
          badgeText = "#FFFFFF";
        }
        if (showWrong) {
          borderColor = colors.danger;
          background = colors.dangerSoft;
          badgeBackground = colors.danger;
          badgeText = "#FFFFFF";
        }

        return (
          <Pressable
            key={o.i}
            disabled={checked} // the answer cannot be changed after checking
            onPress={() => {
              setSelected(o.i);
              setError("");
            }}
            style={[
              styles.option,
              {
                borderColor,
                backgroundColor: background,
                opacity: dimmed ? 0.55 : 1,
              },
            ]}
          >
            <View style={[styles.badge, { backgroundColor: badgeBackground }]}>
              <Text style={{ color: badgeText, fontWeight: "800" }}>
                {String.fromCharCode(65 + pos)}
              </Text>
            </View>
            <Text style={[styles.optionText, { color: colors.text }]}>
              {o.label}
            </Text>
            {showCorrect ? (
              <Ionicons
                name="checkmark-circle"
                size={24}
                color={colors.success}
              />
            ) : null}
            {showWrong ? (
              <Ionicons name="close-circle" size={24} color={colors.danger} />
            ) : null}
          </Pressable>
        );
      })}

      {/* Feedback after checking */}
      {checked ? (
        <View
          style={[
            styles.feedback,
            {
              backgroundColor: wasCorrect
                ? colors.successSoft
                : colors.dangerSoft,
            },
          ]}
        >
          <Ionicons
            name={wasCorrect ? "happy-outline" : "information-circle-outline"}
            size={22}
            color={wasCorrect ? colors.success : colors.danger}
          />
          <Text style={[styles.feedbackText, { color: colors.text }]}>
            {wasCorrect
              ? "Correct!"
              : `Not quite. The correct answer is: ${allOptions[q.correctIndex]}`}
          </Text>
        </View>
      ) : null}

      {error ? (
        <Text style={{ color: colors.danger, fontWeight: "600" }}>{error}</Text>
      ) : null}

      <View style={{ flex: 1 }} />
      <AppButton
        title={buttonTitle}
        icon={buttonIcon}
        onPress={onAction}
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
    gap: 12,
  },
  emptyTitle: { fontSize: 22, fontWeight: "800" },
  emptyText: {
    textAlign: "center",
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 8,
  },
  progressRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  meta: { fontWeight: "600" },
  scorePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  scoreText: { fontWeight: "800" },
  track: { height: 8, borderRadius: 4, overflow: "hidden" },
  fill: { height: 8, borderRadius: 4 },
  questionCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 20,
    marginVertical: 6,
    gap: 10,
  },
  chip: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
  },
  chipText: { fontSize: 12, fontWeight: "700" },
  question: {
    fontSize: 22,
    fontWeight: "800",
    lineHeight: 30,
    letterSpacing: -0.3,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 2,
    borderRadius: 16,
    padding: 12,
  },
  badge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  optionText: { flex: 1, fontSize: 16, fontWeight: "600" },
  feedback: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 14,
  },
  feedbackText: { flex: 1, fontSize: 15, fontWeight: "600" },
});
