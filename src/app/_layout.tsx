/*
 * Planned Lab 8 navigation tree (not implemented yet):
 *
 * Root Stack
 * |-- (tabs) - NativeTabs from 'expo-router/native-tabs' (root header hidden)
 * |   |-- (expenses) - Expenses tab
 * |   |   `-- Stack
 * |   |       |-- index - Expense List (/)
 * |   |       `-- expense/[id] - Expense Details (/expense/:id)
 * |   |           |-- Related Expense links
 * |   |           `-- Optional filter query parameters
 * |   `-- stats - Statistics tab
 * |       `-- Stack
 * |           `-- index - Spending Statistics (/stats)
 * |               `-- Expense data: Total Spending, Average Expense,
 * |                   Number of Expenses, Spending by Category, Highest Expense
 * |-- about - About SpendWise (/about)
 * |-- add-expense - Add Expense modal (/add-expense)
 * `-- +not-found - Invalid route fallback
 *
 * Preserve /, /about, /expense/1, /expense/4 and other expense IDs,
 * along with related-expense links and filter query parameters, during migration.
 */
import { Link, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { useTheme } from '@/hooks/use-theme';

export default function RootLayout() {
  const theme = useTheme();

  return (
    <>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.background },
          headerTintColor: theme.text,
          headerTitleStyle: { color: theme.text },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: theme.background },
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: 'SpendWise',
            headerShown: true,
            headerRight: () => (
              <Link href="/about" style={{ color: theme.primary, fontSize: 16 }}>
                About
              </Link>
            ),
          }}
        />
        <Stack.Screen name="about" options={{ title: 'About SpendWise' }} />
        <Stack.Screen name="expense/[id]" options={{ title: 'Expense Details' }} />
        <Stack.Screen name="+not-found" options={{ title: 'Page not found' }} />
      </Stack>
    </>
  );
}
