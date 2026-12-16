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
import { useTheme } from "../theme";

export default function Edit() {
  const router = useRouter();
  const { colors } = useTheme();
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

  // Shared style for all text inputs
  const inputStyle = [
    styles.input,
    {
      borderColor: colors.border,
      color: colors.text,
      backgroundColor: colors.card,
    },
  ];

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      style={{ backgroundColor: colors.background }}
    >
      <Stack.Screen
        options={{ title: isEdit ? "Edit Question" : "Add Question" }}
      />

      <Text style={[styles.label, { color: colors.text }]}>
        Category (optional)
      </Text>
      <TextInput
        style={inputStyle}
        value={category}
        onChangeText={setCategory}
        placeholder="e.g. Science"
        placeholderTextColor={colors.subtext}
      />

      <Text style={[styles.label, { color: colors.text }]}>Question</Text>
      <TextInput
        style={inputStyle}
        value={text}
        onChangeText={setText}
        placeholder="Enter your question"
        placeholderTextColor={colors.subtext}
        multiline
      />

      {options.map((opt, i) => (
        <View key={i}>
          <Text style={[styles.label, { color: colors.text }]}>
            Option {i + 1}
          </Text>
          <TextInput
            style={inputStyle}
            value={opt}
            onChangeText={(v) => changeOption(i, v)}
          />
        </View>
      ))}

      <Text style={[styles.label, { color: colors.text }]}>
        Which option is correct?
      </Text>
      <View style={styles.row}>
        {[0, 1, 2, 3].map((i) => (
          <Pressable
            key={i}
            style={[
              styles.pick,
              { borderColor: colors.border },
              correct === i && {
                backgroundColor: colors.primary,
                borderColor: colors.primary,
              },
            ]}
            onPress={() => setCorrect(i)}
          >
            <Text style={{ color: correct === i ? "#ffffff" : colors.text }}>
              {i + 1}
            </Text>
          </Pressable>
        ))}
      </View>

      {error ? (
        <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
      ) : null}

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
  input: { borderWidth: 1, borderRadius: 8, padding: 10 },
  row: { flexDirection: "row", gap: 10, marginVertical: 8 },
  pick: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  error: { marginVertical: 8 },
});
