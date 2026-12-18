import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, Card, Icon, Stepper, styles as ui } from '@/components/ui';
import { formatTime } from '@/lib/dates';
import { newId, useStore } from '@/lib/store';
import { colors, habitColors, habitIcons } from '@/lib/theme';
import type { Habit } from '@/lib/types';

const pad = (n: number) => String(n).padStart(2, '0');

export default function HabitEditor() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, saveHabit, deleteHabit } = useStore();
  const existing = data.habits.find((h) => h.id === id);
  const usedColors = data.habits.map((h) => h.color);

  const [habit, setHabit] = useState<Habit>(
    existing ?? {
      id: newId(),
      name: '',
      icon: 'sprout',
      color: habitColors.find((c) => !usedColors.includes(c)) ?? habitColors[0],
      target: 1,
      unit: 'times',
      reminders: ['08:00'],
      message: '',
    },
  );
  const [hour, setHour] = useState(8);
  const [minute, setMinute] = useState(0);

  const set = (patch: Partial<Habit>) => setHabit((h) => ({ ...h, ...patch }));
  const addTime = () => {
    const t = `${pad(hour)}:${pad(minute)}`;
    if (!habit.reminders.includes(t)) set({ reminders: [...habit.reminders, t].sort() });
  };

  const save = () => {
    if (!habit.name.trim()) return;
    saveHabit({ ...habit, name: habit.name.trim(), message: habit.message.trim() });
    router.back();
  };

  const remove = () => {
    const doIt = () => {
      deleteHabit(habit.id);
      router.back();
    };
    if (Platform.OS === 'web') return window.confirm(`Delete “${habit.name}”?`) && doIt();
    Alert.alert('Delete habit?', `“${habit.name}” and its reminders will be removed.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: doIt },
    ]);
  };

  return (
    <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: existing ? 'Edit habit' : 'New habit' }} />

      <Text style={ui.label}>Name</Text>
      <TextInput
        style={ui.input}
        value={habit.name}
        onChangeText={(name) => set({ name })}
        placeholder="e.g. Read 10 pages"
        autoFocus={!existing}
      />

      <Text style={ui.label}>Icon</Text>
      <View style={s.grid}>
        {habitIcons.map((icon) => (
          <Pressable
            key={icon}
            onPress={() => set({ icon })}
            style={[s.iconCell, habit.icon === icon && { borderColor: habit.color, backgroundColor: habit.color + '1F' }]}
          >
            <Icon name={icon} color={habit.icon === icon ? habit.color : colors.muted} />
          </Pressable>
        ))}
      </View>

      <Text style={ui.label}>Color</Text>
      <View style={s.grid}>
        {habitColors.map((c) => (
          <Pressable
            key={c}
            onPress={() => set({ color: c })}
            style={[s.swatch, { backgroundColor: c }, habit.color === c && s.swatchActive]}
            accessibilityLabel={`Color ${c}`}
          >
            {habit.color === c ? <Icon name="check" size={18} color="#fff" /> : null}
          </Pressable>
        ))}
      </View>

      <Text style={ui.label}>Daily goal</Text>
      <Card style={{ gap: 12 }}>
        <Stepper
          value={habit.target}
          onChange={(target) => set({ target })}
          min={1}
          max={50}
          format={(v) => (v === 1 ? 'Once' : `${v}×`)}
        />
        {habit.target > 1 ? (
          <TextInput
            style={ui.input}
            value={habit.unit}
            onChangeText={(unit) => set({ unit })}
            placeholder="unit, e.g. glasses"
          />
        ) : null}
      </Card>

      <Text style={ui.label}>Reminder times</Text>
      <Card style={{ gap: 12 }}>
        <View style={s.grid}>
          {habit.reminders.map((t) => (
            <Pressable
              key={t}
              style={s.timeChip}
              onPress={() => set({ reminders: habit.reminders.filter((r) => r !== t) })}
              accessibilityLabel={`Remove reminder at ${formatTime(t)}`}
            >
              <Text style={s.timeText}>{formatTime(t)}</Text>
              <Icon name="close" size={16} color={colors.primary} />
            </Pressable>
          ))}
          {habit.reminders.length === 0 ? <Text style={ui.muted}>No reminders</Text> : null}
        </View>
        <View style={s.timeRow}>
          <Stepper value={hour} onChange={(v) => setHour((v + 24) % 24)} min={-1} max={24} format={(v) => formatTime(`${pad(v)}:00`).replace(':00', '')} />
          <Stepper value={minute} onChange={(v) => setMinute((v + 60) % 60)} step={5} min={-5} max={60} format={(v) => `:${pad(v)}`} />
        </View>
        <Button label={`Add ${formatTime(`${pad(hour)}:${pad(minute)}`)}`} kind="secondary" icon="bell-plus-outline" onPress={addTime} />
      </Card>

      <Text style={ui.label}>Reminder message</Text>
      <TextInput
        style={ui.input}
        value={habit.message}
        onChangeText={(message) => set({ message })}
        placeholder={`Time for: ${habit.name || 'your habit'}`}
      />

      <Button label="Save" icon="check" onPress={save} disabled={!habit.name.trim()} />
      {existing ? <Button label="Delete habit" kind="danger" icon="trash-can-outline" onPress={remove} /> : null}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { padding: 20, gap: 12, paddingBottom: 60 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  iconCell: {
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatch: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  swatchActive: { borderWidth: 3, borderColor: colors.text },
  timeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  timeText: { color: colors.primary, fontWeight: '600' },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 },
});
