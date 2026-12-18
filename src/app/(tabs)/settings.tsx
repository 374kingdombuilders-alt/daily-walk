import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { Button, Card, Icon, Screen, SectionTitle, styles as ui } from '@/components/ui';
import { formatTime } from '@/lib/dates';
import { notificationsSupported, sendTestReminder } from '@/lib/notifications';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';

function notify(title: string, msg: string) {
  if (Platform.OS === 'web') window.alert(`${title}\n\n${msg}`);
  else Alert.alert(title, msg);
}

export default function SettingsScreen() {
  const { data, updateSettings, remindersBlocked } = useStore();
  const [goalText, setGoalText] = useState(String(data.settings.calorieGoal));

  const saveGoal = () => {
    const n = parseInt(goalText, 10);
    if (n >= 500 && n <= 10000) updateSettings({ calorieGoal: n });
    else setGoalText(String(data.settings.calorieGoal));
  };

  const test = async () => {
    const ok = await sendTestReminder();
    notify(
      ok ? 'Test scheduled' : 'Notifications blocked',
      ok ? 'You should get a notification in about 5 seconds.' : "Allow notifications for this app in your phone's settings.",
    );
  };

  return (
    <Screen title="Settings">
      <SectionTitle>Reminders</SectionTitle>
      <Card style={{ gap: 14 }}>
        <View style={s.row}>
          <View style={{ flex: 1 }}>
            <Text style={s.rowTitle}>Daily reminders</Text>
            <Text style={ui.muted}>
              {notificationsSupported ? 'Notifications at each habit’s reminder times' : 'Available on the phone app'}
            </Text>
          </View>
          <Switch
            value={data.settings.remindersOn}
            onValueChange={(remindersOn) => updateSettings({ remindersOn })}
            trackColor={{ true: colors.primary }}
          />
        </View>
        {remindersBlocked ? (
          <Text style={{ color: colors.danger }}>Notifications are blocked. Allow them in your phone settings.</Text>
        ) : null}
        {notificationsSupported ? <Button label="Send a test reminder" kind="secondary" icon="bell-ring-outline" onPress={test} /> : null}
      </Card>

      <SectionTitle>Calorie goal</SectionTitle>
      <Card style={s.row}>
        <TextInput
          style={[ui.input, { flex: 1 }]}
          value={goalText}
          onChangeText={(t) => setGoalText(t.replace(/[^0-9]/g, ''))}
          onBlur={saveGoal}
          onSubmitEditing={saveGoal}
          keyboardType="number-pad"
          returnKeyType="done"
        />
        <Text style={ui.muted}>kcal / day</Text>
      </Card>

      <SectionTitle>Habits</SectionTitle>
      <Card style={{ paddingVertical: 4 }}>
        {data.habits.map((h, i) => (
          <Pressable
            key={h.id}
            onPress={() => router.push({ pathname: '/habit/[id]', params: { id: h.id } })}
            style={[s.habit, i === data.habits.length - 1 && { borderBottomWidth: 0 }]}
          >
            <Icon name={h.icon} color={h.color} />
            <View style={{ flex: 1 }}>
              <Text style={s.rowTitle}>{h.name}</Text>
              <Text style={ui.muted} numberOfLines={1}>
                {h.target > 1 ? `${h.target} ${h.unit} · ` : ''}
                {h.reminders.length ? h.reminders.map(formatTime).join(', ') : 'No reminders'}
              </Text>
            </View>
            <Icon name="chevron-right" color={colors.muted} />
          </Pressable>
        ))}
      </Card>
      <Button
        label="Add a habit"
        icon="plus"
        onPress={() => router.push({ pathname: '/habit/[id]', params: { id: 'new' } })}
      />

      <Text style={[ui.muted, { textAlign: 'center', marginTop: 12 }]}>
        Your data is stored on this phone only.
      </Text>
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
  habit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
});
