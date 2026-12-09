import { Link, Stack } from 'expo-router';

import { useTheme } from '@/hooks/use-theme';

export default function ExpensesLayout() {
  const theme = useTheme();

  return (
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
          headerRight: () => (
            <Link href="/about" style={{ color: theme.primary, fontSize: 16 }}>About</Link>
          ),
        }}
      />
      <Stack.Screen name="expense/[id]" options={{ title: 'Expense Details' }} />
    </Stack>
  );
}
