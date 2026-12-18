import { Tabs } from 'expo-router';
import { Icon } from '@/components/ui';
import { colors } from '@/lib/theme';

const tabs = [
  { name: 'index', title: 'Today', icon: 'check-circle-outline' },
  { name: 'food', title: 'Food', icon: 'food-apple-outline' },
  { name: 'progress', title: 'Progress', icon: 'chart-bar' },
  { name: 'settings', title: 'Settings', icon: 'cog-outline' },
];

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
      }}
    >
      {tabs.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{ title: t.title, tabBarIcon: ({ color }) => <Icon name={t.icon} size={26} color={String(color)} /> }}
        />
      ))}
    </Tabs>
  );
}
