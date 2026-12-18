import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, Icon, Screen, SectionTitle, styles as ui } from '@/components/ui';
import { addDays, prettyDate, shortDay, todayKey } from '@/lib/dates';
import { caloriesFor, streak, useStore } from '@/lib/store';
import { colors } from '@/lib/theme';

const CHART_HEIGHT = 140;

export default function ProgressScreen() {
  const { data } = useStore();
  const today = todayKey();
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const [selected, setSelected] = useState(today);

  const kcal = days.map((d) => caloriesFor(data.foods[d]));
  const goal = data.settings.calorieGoal;
  const scaleMax = Math.max(goal * 1.15, ...kcal, 1);
  const logged = kcal.filter((k) => k > 0);
  const avg = logged.length ? Math.round(logged.reduce((a, b) => a + b, 0) / logged.length) : 0;
  const selectedKcal = kcal[days.indexOf(selected)] ?? 0;

  return (
    <Screen title="Progress" subtitle="Last 7 days">
      <SectionTitle>Habits</SectionTitle>
      <Card>
        <View style={s.gridHeader}>
          <View style={{ flex: 1 }} />
          {days.map((d) => (
            <Text key={d} style={[s.dayLabel, d === today && { color: colors.primary, fontWeight: '700' }]}>
              {shortDay(d)}
            </Text>
          ))}
        </View>
        {data.habits.map((h) => {
          const doneDays = days.filter((d) => (data.logs[d]?.[h.id] ?? 0) >= h.target).length;
          return (
            <View key={h.id} style={s.gridRow}>
              <View style={s.habitLabel}>
                <Icon name={h.icon} size={18} color={h.color} />
                <View style={{ flex: 1 }}>
                  <Text style={s.habitName} numberOfLines={1}>
                    {h.name}
                  </Text>
                  <Text style={s.habitMeta}>
                    {doneDays}/7 · 🔥 {streak(data, h)}
                  </Text>
                </View>
              </View>
              {days.map((d) => {
                const n = data.logs[d]?.[h.id] ?? 0;
                const full = n >= h.target;
                const partial = n > 0 && !full;
                return (
                  <View key={d} style={s.cell}>
                    <View
                      style={[
                        s.dot,
                        full && { backgroundColor: h.color, borderColor: h.color },
                        partial && { borderColor: h.color, backgroundColor: h.color + '40' },
                      ]}
                    />
                  </View>
                );
              })}
            </View>
          );
        })}
        <View style={s.legend}>
          <View style={[s.dot, s.legendDot, { backgroundColor: colors.muted, borderColor: colors.muted }]} />
          <Text style={ui.muted}>done</Text>
          <View style={[s.dot, s.legendDot, { borderColor: colors.muted, backgroundColor: colors.muted + '40' }]} />
          <Text style={ui.muted}>partly</Text>
          <View style={[s.dot, s.legendDot]} />
          <Text style={ui.muted}>missed</Text>
        </View>
      </Card>

      <SectionTitle>Calories</SectionTitle>
      <Card>
        <Text style={ui.label}>{prettyDate(selected)}</Text>
        <Text style={s.headline}>
          {selectedKcal} <Text style={s.headlineSub}>kcal of {goal} goal</Text>
        </Text>
        <View style={s.chart}>
          <View style={[s.goalLine, { bottom: (goal / scaleMax) * CHART_HEIGHT }]}>
            <Text style={s.goalText}>goal</Text>
          </View>
          {days.map((d, i) => {
            const h = (kcal[i] / scaleMax) * CHART_HEIGHT;
            const isSel = d === selected;
            return (
              <Pressable
                key={d}
                style={s.barSlot}
                onPress={() => setSelected(d)}
                accessibilityLabel={`${prettyDate(d)}: ${kcal[i]} calories`}
              >
                <View
                  style={[
                    s.bar,
                    { height: Math.max(h, kcal[i] ? 3 : 0), backgroundColor: isSel ? colors.primary : '#9DBBAA' },
                  ]}
                />
              </Pressable>
            );
          })}
        </View>
        <View style={s.axis}>
          {days.map((d) => (
            <Text key={d} style={[s.axisLabel, d === selected && { color: colors.text, fontWeight: '700' }]}>
              {shortDay(d)}
            </Text>
          ))}
        </View>
        <Text style={[ui.muted, { marginTop: 10 }]}>
          {logged.length
            ? `Average on days you logged: ${avg} kcal. Tap a bar to see that day.`
            : 'Log food in the Food tab to see your calories here.'}
        </Text>
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  gridHeader: { flexDirection: 'row', marginBottom: 6 },
  gridRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  habitLabel: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 6 },
  habitName: { fontSize: 14, fontWeight: '600', color: colors.text },
  habitMeta: { fontSize: 12, color: colors.muted },
  dayLabel: { width: 26, textAlign: 'center', fontSize: 12, color: colors.muted },
  cell: { width: 26, alignItems: 'center' },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 1.5, borderColor: colors.border },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  legendDot: { width: 12, height: 12, marginLeft: 6 },
  headline: { fontSize: 26, fontWeight: '700', color: colors.text, marginTop: 2 },
  headlineSub: { fontSize: 14, fontWeight: '500', color: colors.muted },
  chart: { height: CHART_HEIGHT, flexDirection: 'row', alignItems: 'flex-end', marginTop: 16, gap: 2 },
  goalLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.muted,
  },
  goalText: { position: 'absolute', right: 0, top: -16, fontSize: 11, color: colors.muted },
  barSlot: { flex: 1, height: '100%', justifyContent: 'flex-end', alignItems: 'center' },
  bar: { width: '60%', borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  axis: { flexDirection: 'row', gap: 2, marginTop: 6 },
  axisLabel: { flex: 1, textAlign: 'center', fontSize: 12, color: colors.muted },
});
