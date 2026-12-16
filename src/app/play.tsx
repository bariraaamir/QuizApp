import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Button, Pressable, StyleSheet, Text, View } from "react-native";
import { getQuestions, Question, saveScore } from "../db/database";
import { useTheme } from "../theme";

export default function Play() {
  const router = useRouter();
  const { colors } = useTheme();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0); // current question number
  const [selected, setSelected] = useState<number | null>(null); // chosen option
  const [score, setScore] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  // Load the questions in random order every time the screen opens
  useFocusEffect(
    useCallback(() => {
      getQuestions().then((data) => {
        setQuestions([...data].sort(() => Math.random() - 0.5));
        setIndex(0);
        setSelected(null);
        setScore(0);
        setError("");
        setLoaded(true);
      });
    }, []),
  );

  if (!loaded) return null;

  // No questions yet: tell the user what to do
  if (questions.length === 0) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={[styles.empty, { color: colors.text }]}>
          There are no questions yet. Add some questions first.
        </Text>
        <Button title="Add Question" onPress={() => router.replace("/edit")} />
      </View>
    );
  }

  const q = questions[index];
  const total = questions.length;

  // Keep the original index of each option so we can compare with correctIndex.
  // Empty options (option 3 and 4 are optional) are skipped.
  const options = [q.option1, q.option2, q.option3, q.option4]
    .map((label, i) => ({ label, i }))
    .filter((o) => o.label && o.label.trim() !== "");

  const onNext = async () => {
    // Validation: an answer must be selected
    if (selected === null) {
      setError("Please select an answer.");
      return;
    }
    setError("");

    const newScore = score + (selected === q.correctIndex ? 1 : 0);

    if (index === total - 1) {
      // Last question: save the score and open the result screen
      await saveScore(newScore, total);
      router.replace({
        pathname: "/result",
        params: { score: String(newScore), total: String(total) },
      });
    } else {
      setScore(newScore);
      setIndex(index + 1);
      setSelected(null);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={{ color: colors.subtext }}>
        Question {index + 1} of {total}
      </Text>
      <Text style={[styles.question, { color: colors.text }]}>{q.text}</Text>

      {options.map((o) => (
        <Pressable
          key={o.i}
          style={[
            styles.option,
            { borderColor: colors.border, backgroundColor: colors.card },
            selected === o.i && {
              backgroundColor: colors.primary,
              borderColor: colors.primary,
            },
          ]}
          onPress={() => setSelected(o.i)}
        >
          <Text
            style={{
              fontSize: 16,
              color: selected === o.i ? "#ffffff" : colors.text,
            }}
          >
            {o.label}
          </Text>
        </Pressable>
      ))}

      {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}

      <Button
        title={index === total - 1 ? "Finish" : "Next"}
        onPress={onNext}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 12 },
  center: { flex: 1, justifyContent: "center", padding: 20, gap: 12 },
  empty: { textAlign: "center", fontSize: 16 },
  question: { fontSize: 22, fontWeight: "600", marginVertical: 12 },
  option: { borderWidth: 1, borderRadius: 8, padding: 14 },
});
