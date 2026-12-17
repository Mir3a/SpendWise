import { NativeTabs } from 'expo-router/native-tabs';
import { useSyncExternalStore } from 'react';

import { getExpenseCount, subscribeToExpenseCount } from '@/data/api';
import { useTheme } from '@/hooks/use-theme';

export default function TabLayout() {
  const theme = useTheme();
  const expenseCount = useSyncExternalStore(subscribeToExpenseCount, getExpenseCount, getExpenseCount);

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
        <NativeTabs.Trigger.Badge hidden={expenseCount === 0}>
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
