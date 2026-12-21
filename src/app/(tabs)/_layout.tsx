import { NativeTabs } from 'expo-router/native-tabs';

import { useTheme } from '@/hooks/use-theme';
import { useExpensesStore } from '@/store/useExpensesStore';

export default function TabLayout() {
  const theme = useTheme();
  const expenseCount = useExpensesStore((state) => state.expenses.length);
  const hydrated = useExpensesStore((state) => state.hydrated);

  return (
    <NativeTabs
      backgroundColor={theme.background}
      disableTransparentOnScrollEdge
      tintColor={theme.primary}
      iconColor={{ default: theme.muted, selected: theme.primary }}
      labelStyle={{ default: { color: theme.muted }, selected: { color: theme.primary } }}
    >
      <NativeTabs.Trigger name="(expenses)">
        <NativeTabs.Trigger.Label>Expenses</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'list.bullet', selected: 'list.bullet.rectangle.fill' }}
          md="receipt_long"
        />
        <NativeTabs.Trigger.Badge hidden={!hydrated || expenseCount === 0}>
          {String(expenseCount)}
        </NativeTabs.Trigger.Badge>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="stats">
        <NativeTabs.Trigger.Label>Statistics</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'chart.bar', selected: 'chart.bar.fill' }}
          md="bar_chart"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
