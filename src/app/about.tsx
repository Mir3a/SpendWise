import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FontSize, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const technologies = [
  'React Native',
  'Expo',
  'TypeScript',
  'Expo Router',
  'Supabase (planned integration)',
];

export default function AboutScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.content, { paddingBottom: Spacing.xl + insets.bottom }]}
      contentInsetAdjustmentBehavior="automatic"
    >
      <View style={styles.body}>
        <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">
          About SpendWise
        </Text>
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.description, { color: theme.text }]}>
            SpendWise is a cross-platform personal finance application that helps users record
            expenses, organize transactions into categories, and monitor their spending habits.
          </Text>
          <Text style={[styles.description, { color: theme.muted }]}>
            The application is being developed using React Native, Expo, TypeScript, and Expo Router
            as part of a Cross-Platform Development university project.
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]} accessibilityRole="header">
            Technologies
          </Text>
          {technologies.map(technology => (
            <Text key={technology} style={[styles.technology, { color: theme.muted }]}>
              {technology}
            </Text>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: Spacing.md },
  body: { width: '100%', maxWidth: 600, alignSelf: 'center', gap: Spacing.md },
  title: { fontSize: FontSize.hero, fontWeight: '700' },
  card: {
    borderRadius: Radius.md,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  description: { fontSize: FontSize.body, lineHeight: 24 },
  sectionTitle: { fontSize: FontSize.title, fontWeight: '700' },
  technology: { fontSize: FontSize.body, lineHeight: 24 },
});
