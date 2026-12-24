import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import AppButton from "../components/AppButton";
import { addQuestion, getQuestionById, updateQuestion } from "../db/database";
import { shadow, useTheme } from "../theme";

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
  const [saving, setSaving] = useState(false); // true while the question is being saved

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
    if (saving) return; // ignore extra taps while a save is running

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

    setSaving(true);
    try {
      if (isEdit) {
        await updateQuestion(Number(id), question);
        Alert.alert("Updated", "Your question has been updated.");
      } else {
        await addQuestion(question);
        Alert.alert("Saved", "Your question has been saved.");
      }
      router.back();
    } catch {
      setError("Could not save the question. Please try again.");
    } finally {
      setSaving(false); // allow saving again
    }
  };

  // Shared style for text inputs
  const inputStyle = [
    styles.input,
    {
      borderColor: colors.border,
      color: colors.text,
      backgroundColor: colors.input,
    },
  ];

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Stack.Screen
        options={{ title: isEdit ? "Edit Question" : "Add Question" }}
      />

      {/* Question details */}
      <View
        style={[
          styles.section,
          shadow,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.label, { color: colors.subtext }]}>
          CATEGORY (OPTIONAL)
        </Text>
        <TextInput
          style={inputStyle}
          value={category}
          onChangeText={setCategory}
          placeholder="e.g. Science"
          placeholderTextColor={colors.subtext}
        />

        <Text style={[styles.label, { color: colors.subtext }]}>QUESTION</Text>
        <TextInput
          style={[inputStyle, { minHeight: 70, textAlignVertical: "top" }]}
          value={text}
          onChangeText={setText}
          placeholder="Enter your question"
          placeholderTextColor={colors.subtext}
          multiline
        />
      </View>

      {/* Options: tap the circle to mark the correct answer */}
      <View
        style={[
          styles.section,
          shadow,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.label, { color: colors.subtext }]}>
          OPTIONS (TAP THE CIRCLE FOR THE CORRECT ANSWER)
        </Text>
        {options.map((opt, i) => (
          <View key={i} style={styles.optionRow}>
            <Pressable onPress={() => setCorrect(i)} hitSlop={8}>
              <Ionicons
                name={correct === i ? "radio-button-on" : "radio-button-off"}
                size={26}
                color={correct === i ? colors.success : colors.subtext}
              />
            </Pressable>
            <TextInput
              style={[inputStyle, { flex: 1 }]}
              value={opt}
              onChangeText={(v) => changeOption(i, v)}
              placeholder={`Option ${i + 1}${i > 1 ? " (optional)" : ""}`}
              placeholderTextColor={colors.subtext}
            />
          </View>
        ))}
      </View>

      {error ? (
        <View style={[styles.errorBox, { backgroundColor: colors.dangerSoft }]}>
          <Ionicons name="alert-circle" size={18} color={colors.danger} />
          <Text style={{ color: colors.danger, flex: 1 }}>{error}</Text>
        </View>
      ) : null}

      <AppButton
        title={isEdit ? "Update Question" : "Save Question"}
        icon="checkmark"
        onPress={onSave}
        loading={saving}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 14 },
  section: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 8 },
  label: { fontSize: 12, fontWeight: "700", marginTop: 4 },
  input: { borderWidth: 1, borderRadius: 12, padding: 12 },
  optionRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 12,
  },
});
