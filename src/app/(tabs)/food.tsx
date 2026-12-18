import { router } from 'expo-router';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, DateSwitcher, Icon, ProgressBar, Screen, SectionTitle, styles as ui } from '@/components/ui';
import { caloriesFor, useStore } from '@/lib/store';
import { colors } from '@/lib/theme';
import { meals } from '@/lib/foods';
import type { FoodEntry } from '@/lib/types';

export default function FoodScreen() {
  const { data, selectedDate, setSelectedDate, removeFood } = useStore();
  const entries = data.foods[selectedDate] ?? [];
  const eaten = caloriesFor(entries);
  const goal = data.settings.calorieGoal;
  const left = goal - eaten;

  const confirmRemove = (f: FoodEntry) => {
    const doRemove = () => removeFood(selectedDate, f.id);
    if (Platform.OS === 'web') return doRemove();
    Alert.alert('Remove food?', f.name, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: doRemove },
    ]);
  };

  return (
    <Screen title="Food diary" subtitle="Calories">
      <DateSwitcher date={selectedDate} onChange={setSelectedDate} />

      <Card>
        <View style={s.statsRow}>
          <Stat label="Goal" value={goal} />
          <Text style={s.op}>−</Text>
          <Stat label="Eaten" value={eaten} />
          <Text style={s.op}>=</Text>
          <Stat label={left >= 0 ? 'Left' : 'Over'} value={Math.abs(left)} danger={left < 0} />
        </View>
        <View style={{ marginTop: 14 }}>
          <ProgressBar value={goal ? eaten / goal : 0} color={left < 0 ? colors.danger : colors.primary} height={10} />
        </View>
      </Card>

      {meals.map((m) => {
        const items = entries.filter((e) => e.meal === m.key);
        const kcal = caloriesFor(items);
        return (
          <View key={m.key} style={{ gap: 8 }}>
            <SectionTitle right={<Text style={ui.muted}>{kcal} kcal</Text>}>{m.label}</SectionTitle>
            <Card style={{ paddingVertical: 6 }}>
              {items.map((f) => (
                <Pressable key={f.id} onLongPress={() => confirmRemove(f)} style={s.item}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.itemName}>{f.name}</Text>
                    <Text style={ui.muted}>
                      {f.servings} × {Math.round(f.calories)} kcal
                    </Text>
                  </View>
                  <Text style={s.itemKcal}>{Math.round(f.calories * f.servings)}</Text>
                  <Pressable hitSlop={10} onPress={() => confirmRemove(f)} accessibilityLabel={`Remove ${f.name}`}>
                    <Icon name="close" size={18} color={colors.muted} />
                  </Pressable>
                </Pressable>
              ))}
              <Pressable
                style={s.add}
                onPress={() => router.push({ pathname: '/add-food', params: { meal: m.key } })}
              >
                <Icon name="plus-circle" size={20} color={colors.primary} />
                <Text style={s.addText}>Add to {m.label.toLowerCase()}</Text>
              </Pressable>
            </Card>
          </View>
        );
      })}
    </Screen>
  );
}

function Stat({ label, value, danger }: { label: string; value: number; danger?: boolean }) {
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <Text style={[s.statValue, danger && { color: colors.danger }]}>{value}</Text>
      <Text style={ui.muted}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  statsRow: { flexDirection: 'row', alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: '700', color: colors.text },
  op: { fontSize: 20, color: colors.muted },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemName: { fontSize: 16, color: colors.text, fontWeight: '500' },
  itemKcal: { fontSize: 16, fontWeight: '600', color: colors.text },
  add: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12 },
  addText: { color: colors.primary, fontWeight: '600', fontSize: 15 },
});
