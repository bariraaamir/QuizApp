import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme';

type Props = {
  size?: number; // size of the square logo mark
  showText?: boolean; // show the "Quiz App" name next to it
};

// Small logo: a yellow rounded square with a question mark, plus the app name
export default function Logo({ size = 32, showText = true }: Props) {
  const { colors } = useTheme();

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.mark,
          { width: size, height: size, borderRadius: size * 0.3, backgroundColor: colors.accent },
        ]}
      >
        <Text style={[styles.question, { fontSize: size * 0.7 }]}>?</Text>
      </View>
      {showText ? <Text style={[styles.name, { color: colors.text }]}>Quiz App</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: { alignItems: 'center', justifyContent: 'center' },
  question: { color: '#14183A', fontWeight: '900' },
  name: { fontSize: 18, fontWeight: '800', letterSpacing: -0.3 },
});