import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  ViewStyle,
} from "react-native";
import { useTheme } from "../theme";

type Props = {
  title: string;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap; // optional icon on the left
  variant?: "primary" | "secondary" | "danger" | "accent";
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
};

// A reusable rounded button
export default function AppButton({
  title,
  onPress,
  icon,
  variant = "primary",
  disabled,
  loading,
  style,
}: Props) {
  const { colors } = useTheme();

  // Pick colors by variant
  let background = colors.primary;
  let foreground = "#FFFFFF";
  if (variant === "secondary") {
    background = colors.primarySoft;
    foreground = colors.primary;
  } else if (variant === "danger") {
    background = colors.danger;
  } else if (variant === "accent") {
    background = colors.accent;
    foreground = "#14183A"; // dark text stays readable on yellow in both themes
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: background,
          opacity: disabled ? 0.5 : 1,
          transform: [{ scale: pressed ? 0.97 : 1 }], // small press effect
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={foreground} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={20} color={foreground} /> : null}
          <Text style={[styles.text, { color: foreground }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderRadius: 16,
  },
  text: { fontSize: 16, fontWeight: "800", letterSpacing: 0.2 },
});
