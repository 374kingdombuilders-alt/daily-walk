import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, DateSwitcher, Icon, ProgressBar, Screen, SectionTitle, styles as ui } from '@/components/ui';
import { greeting } from '@/lib/dates';
import { caloriesFor, streak, useStore } from '@/lib/store';
import { colors } from '@/lib/theme';
import type { Habit } from '@/lib/types';
import { verseFor } from '@/lib/verses';

export default function TodayScreen() {
  const { data, selectedDate, setSelectedDate, setCount, remindersBlocked } = useStore();
  const log = data.logs[selectedDate] ?? {};
  const done = data.habits.filter((h) => (log[h.id] ?? 0) >= h.target).length;
  const total = data.habits.length;
  const eaten = caloriesFor(data.foods[selectedDate]);
  const goal = data.settings.calorieGoal;
  const verse = verseFor(selectedDate);

  return (
    <Screen title={greeting()} subtitle="Daily Walk">
      <DateSwitcher date={selectedDate} onChange={setSelectedDate} />

      {remindersBlocked ? (
        <Card style={{ backgroundColor: '#FFF6E5', borderColor: '#F1D9A6' }}>
          <Text style={{ color: colors.text }}>
            Notifications are turned off for this app, so reminders can’t fire. Allow notifications in your phone’s settings.
          </Text>
        </Card>
      ) : null}

      <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary }}>
        <Text style={s.verseText}>“{verse.text}”</Text>
        <Text style={s.verseRef}>{verse.ref}</Text>
      </Card>

      <Card>
        <View style={s.summaryRow}>
          <View style={{ flex: 1 }}>
            <Text style={ui.label}>Habits</Text>
            <Text style={s.big}>
              {done}
              <Text style={s.bigSub}> / {total} done</Text>
            </Text>
          </View>
          <Pressable style={{ flex: 1 }} onPress={() => router.navigate('/food')}>
            <Text style={ui.label}>Calories</Text>
            <Text style={s.big}>
              {eaten}
              <Text style={s.bigSub}> / {goal}</Text>
            </Text>
          </Pressable>
        </View>
        <View style={{ gap: 8, marginTop: 12 }}>
          <ProgressBar value={total ? done / total : 0} />
          <ProgressBar value={goal ? eaten / goal : 0} color={eaten > goal ? colors.danger : '#8AA899'} />
        </View>
      </Card>

      <SectionTitle>Your habits</SectionTitle>
      {data.habits.map((h) => (
        <HabitRow
          key={h.id}
          habit={h}
          count={log[h.id] ?? 0}
          streakDays={streak(data, h)}
          onSet={(n) => setCount(selectedDate, h.id, Math.min(n, h.target * 3))}
        />
      ))}
      {total === 0 ? <Text style={ui.muted}>No habits yet. Add one in Settings.</Text> : null}
    </Screen>
  );
}

function HabitRow({
  habit,
  count,
  streakDays,
  onSet,
}: {
  habit: Habit;
  count: number;
  streakDays: number;
  onSet: (n: number) => void;
}) {
  const complete = count >= habit.target;
  const counted = habit.target > 1;

  return (
    <Card style={complete ? { borderColor: habit.color } : undefined}>
      <View style={s.habitRow}>
        <View style={[s.habitIcon, { backgroundColor: habit.color + '1F' }]}>
          <Icon name={habit.icon} size={26} color={habit.color} />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={s.habitName}>{habit.name}</Text>
          <Text style={ui.muted}>
            {counted ? `${count} of ${habit.target} ${habit.unit}` : complete ? 'Done' : 'Not yet'}
            {streakDays > 0 ? `  ·  🔥 ${streakDays}-day streak` : ''}
          </Text>
        </View>
        {counted ? (
          <View style={s.countBtns}>
            <Pressable hitSlop={8} onPress={() => onSet(count - 1)} style={s.roundBtn} accessibilityLabel={`Less ${habit.name}`}>
              <Icon name="minus" size={20} color={colors.muted} />
            </Pressable>
            <Pressable
              hitSlop={8}
              onPress={() => onSet(count + 1)}
              style={[s.roundBtn, { backgroundColor: habit.color }]}
              accessibilityLabel={`More ${habit.name}`}
            >
              <Icon name="plus" size={20} color="#fff" />
            </Pressable>
          </View>
        ) : (
          <Pressable
            hitSlop={8}
            onPress={() => onSet(complete ? 0 : 1)}
            style={[s.check, complete && { backgroundColor: habit.color, borderColor: habit.color }]}
            accessibilityLabel={`Mark ${habit.name} ${complete ? 'not done' : 'done'}`}
          >
            {complete ? <Icon name="check" size={22} color="#fff" /> : null}
          </Pressable>
        )}
      </View>
      {counted ? (
        <View style={{ marginTop: 12 }}>
          <ProgressBar value={count / habit.target} color={habit.color} height={6} />
        </View>
      ) : null}
    </Card>
  );
}

const s = StyleSheet.create({
  verseText: { color: '#fff', fontSize: 16, lineHeight: 23, fontStyle: 'italic' },
  verseRef: { color: '#CFE3D7', marginTop: 8, fontWeight: '600' },
  summaryRow: { flexDirection: 'row', gap: 12 },
  big: { fontSize: 26, fontWeight: '700', color: colors.text, marginTop: 2 },
  bigSub: { fontSize: 15, fontWeight: '500', color: colors.muted },
  habitRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  habitIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  habitName: { fontSize: 17, fontWeight: '600', color: colors.text },
  countBtns: { flexDirection: 'row', gap: 10 },
  roundBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F0EEE8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
