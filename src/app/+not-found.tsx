import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { FontSize, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function NotFoundScreen() {
  const theme = useTheme();

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">
          Page not found
        </Text>
        <Text style={[styles.message, { color: theme.muted }]}>
          The page you&apos;re looking for doesn&apos;t exist.
        </Text>
        <Link
          href="/"
          replace
          accessibilityRole="button"
          style={[styles.link, { backgroundColor: theme.primary, color: theme.onPrimary }]}
        >
          Go to SpendWise
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', padding: Spacing.lg },
  content: { width: '100%', maxWidth: 600, alignSelf: 'center', alignItems: 'center', gap: Spacing.md },
  title: { fontSize: FontSize.hero, fontWeight: '700', textAlign: 'center' },
  message: { fontSize: FontSize.body, textAlign: 'center' },
  link: {
    overflow: 'hidden',
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    fontSize: FontSize.body,
    fontWeight: '700',
    textAlign: 'center',
  },
});
