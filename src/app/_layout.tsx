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
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { SettingsProvider } from '@/context/SettingsContext';
import { useHeaderOptions } from '@/hooks/use-header-options';
import { useExpensesStore } from '@/store/useExpensesStore';

export const unstable_settings = { anchor: '(tabs)' };

export default function RootLayout() {
  const headerOptions = useHeaderOptions();
  const load = useExpensesStore((state) => state.load);

  useEffect(() => {
    if (useExpensesStore.getState().status === 'idle') void load();
  }, [load]);

  return (
    <SettingsProvider>
      <StatusBar style="auto" />
      <Stack screenOptions={headerOptions}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="about" options={{ title: 'About SpendWise' }} />
        <Stack.Screen name="add-expense" options={{ title: 'Add Expense', presentation: 'modal' }} />
        <Stack.Screen name="edit-expense/[id]" options={{ title: 'Edit Expense', presentation: 'modal' }} />
        <Stack.Screen
          name="category-info"
          options={{
            title: 'Expense Categories',
            presentation: 'formSheet',
            sheetAllowedDetents: [0.5, 1],
            sheetGrabberVisible: true,
          }}
        />
        <Stack.Screen name="+not-found" options={{ title: 'Page not found' }} />
      </Stack>
    </SettingsProvider>
  );
}
