import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    Button,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { addQuestion, getQuestionById, updateQuestion } from "../db/database";

export default function Edit() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>(); // present only when editing
  const isEdit = !!id;

  const [category, setCategory] = useState("");
  const [text, setText] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correct, setCorrect] = useState<number | null>(null);
  const [error, setError] = useState("");

  // When editing, load the saved question and fill the form
  useEffect(() => {
    if (!id) return;
    getQuestionById(Number(id)).then((q) => {
      if (!q) return;
      setCategory(q.category ?? "");
      setText(q.text);
      setOptions([q.option1, q.option2, q.option3 ?? "", q.option4 ?? ""]);
      setCorrect(q.correctIndex);
    });
  }, [id]);

  // Update the value of one option
  const changeOption = (i: number, value: string) => {
    const copy = [...options];
    copy[i] = value;
    setOptions(copy);
  };

  // Validation: return an error message for invalid input
  const validate = (): string => {
    if (!text.trim()) return "Please enter a question.";
    if (!options[0].trim() || !options[1].trim())
      return "Option 1 and Option 2 are required.";
    if (correct === null) return "Please select the correct answer.";
    if (!options[correct].trim()) return "The correct answer cannot be empty.";
    return "";
  };

  const onSave = async () => {
    const msg = validate();
    setError(msg);
    if (msg) return; // stop if there is an error

    const question = {
      category: category.trim(),
      text: text.trim(),
      option1: options[0].trim(),
      option2: options[1].trim(),
      option3: options[2].trim(),
      option4: options[3].trim(),
      correctIndex: correct!,
    };

    if (isEdit) {
      await updateQuestion(Number(id), question);
      Alert.alert("Updated", "Your question has been updated.");
    } else {
      await addQuestion(question);
      Alert.alert("Saved", "Your question has been saved.");
    }
    router.back();
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen
        options={{ title: isEdit ? "Edit Question" : "Add Question" }}
      />

      <Text style={styles.label}>Category (optional)</Text>
      <TextInput
        style={styles.input}
        value={category}
        onChangeText={setCategory}
        placeholder="e.g. Science"
      />

      <Text style={styles.label}>Question</Text>
      <TextInput
        style={styles.input}
        value={text}
        onChangeText={setText}
        placeholder="Enter your question"
        multiline
      />

      {options.map((opt, i) => (
        <View key={i}>
          <Text style={styles.label}>Option {i + 1}</Text>
          <TextInput
            style={styles.input}
            value={opt}
            onChangeText={(v) => changeOption(i, v)}
          />
        </View>
      ))}

      <Text style={styles.label}>Which option is correct?</Text>
      <View style={styles.row}>
        {[0, 1, 2, 3].map((i) => (
          <Pressable
            key={i}
            style={[styles.pick, correct === i && styles.picked]}
            onPress={() => setCorrect(i)}
          >
            <Text style={correct === i ? styles.pickedText : undefined}>
              {i + 1}
            </Text>
          </Pressable>
        ))}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button
        title={isEdit ? "Update Question" : "Save Question"}
        onPress={onSave}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 8 },
  label: { fontWeight: "600", marginTop: 6 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 10 },
  row: { flexDirection: "row", gap: 10, marginVertical: 8 },
  pick: {
    borderWidth: 1,
    borderColor: "#999",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  picked: { backgroundColor: "#2563eb", borderColor: "#2563eb" },
  pickedText: { color: "white" },
  error: { color: "red", marginVertical: 8 },
});
