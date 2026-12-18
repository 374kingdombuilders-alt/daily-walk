import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, Card, Chip, Icon, Stepper, styles as ui } from '@/components/ui';
import { commonFoods, meals, searchOnline, type FoodItem } from '@/lib/foods';
import { recentFoods, useStore } from '@/lib/store';
import { colors } from '@/lib/theme';
import type { Meal } from '@/lib/types';

function defaultMeal(): Meal {
  const h = new Date().getHours();
  if (h < 11) return 'breakfast';
  if (h < 15) return 'lunch';
  if (h < 21) return 'dinner';
  return 'snack';
}

type Draft = { name: string; calories: string; serving: string };

export default function AddFoodScreen() {
  const params = useLocalSearchParams<{ meal?: Meal }>();
  const { data, selectedDate, addFood } = useStore();
  const [meal, setMeal] = useState<Meal>(params.meal ?? defaultMeal());
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [servings, setServings] = useState(1);
  const [online, setOnline] = useState<FoodItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const recents: FoodItem[] = useMemo(
    () => recentFoods(data).map((f) => ({ name: f.name, serving: '1 serving', calories: f.calories })),
    [data],
  );

  const q = query.trim().toLowerCase();
  const local = useMemo(() => {
    const pool = [...recents, ...commonFoods.filter((c) => !recents.some((r) => r.name === c.name))];
    return q ? pool.filter((f) => f.name.toLowerCase().includes(q)) : pool;
  }, [q, recents]);

  const runOnline = async () => {
    if (!q) return;
    setLoading(true);
    setError('');
    try {
      const results = await searchOnline(query.trim());
      setOnline(results);
      if (results.length === 0) setError('No products found online. Try different words or enter it manually.');
    } catch {
      setError("Couldn't reach the food database. Check your connection, or enter it manually.");
    } finally {
      setLoading(false);
    }
  };

  const pick = (f: FoodItem) => {
    setDraft({ name: f.name, calories: String(f.calories), serving: f.serving });
    setServings(1);
  };

  const kcal = Number(draft?.calories) || 0;
  const canSave = !!draft && draft.name.trim().length > 0 && kcal > 0;

  const save = () => {
    if (!draft || !canSave) return;
    addFood(selectedDate, { name: draft.name.trim(), calories: kcal, servings, meal });
    router.back();
  };

  if (draft) {
    return (
      <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
        <Text style={ui.label}>Food</Text>
        <TextInput
          style={ui.input}
          value={draft.name}
          onChangeText={(name) => setDraft({ ...draft, name })}
          placeholder="e.g. Chicken adobo"
          autoFocus={!draft.name}
        />
        <Text style={ui.label}>Calories per serving{draft.serving ? ` (${draft.serving})` : ''}</Text>
        <TextInput
          style={ui.input}
          value={draft.calories}
          onChangeText={(calories) => setDraft({ ...draft, calories: calories.replace(/[^0-9.]/g, '') })}
          keyboardType="numeric"
          placeholder="kcal"
        />
        <Text style={ui.label}>Servings</Text>
        <Stepper value={servings} onChange={setServings} step={0.5} min={0.5} max={20} />
        <Text style={ui.label}>Meal</Text>
        <View style={s.chips}>
          {meals.map((m) => (
            <Chip key={m.key} label={m.label} active={meal === m.key} onPress={() => setMeal(m.key)} />
          ))}
        </View>
        <Card style={{ alignItems: 'center' }}>
          <Text style={s.total}>{Math.round(kcal * servings)} kcal</Text>
        </Card>
        <Button label="Add to diary" icon="check" onPress={save} disabled={!canSave} />
        <Button label="Back to search" kind="secondary" onPress={() => setDraft(null)} />
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
      <View style={s.search}>
        <Icon name="magnify" color={colors.muted} />
        <TextInput
          style={s.searchInput}
          value={query}
          onChangeText={(t) => {
            setQuery(t);
            setOnline(null);
            setError('');
          }}
          placeholder="Search foods…"
          returnKeyType="search"
          onSubmitEditing={runOnline}
        />
      </View>

      <Button
        label="Enter calories manually"
        kind="secondary"
        icon="pencil"
        onPress={() => setDraft({ name: query.trim(), calories: '', serving: '' })}
      />

      {q ? (
        <Button label={`Search online for “${query.trim()}”`} icon="web" onPress={runOnline} />
      ) : null}
      {loading ? <ActivityIndicator color={colors.primary} /> : null}
      {error ? <Text style={ui.muted}>{error}</Text> : null}

      {online && online.length > 0 ? (
        <>
          <Text style={ui.label}>Online results (Open Food Facts)</Text>
          <FoodList items={online} onPick={pick} />
        </>
      ) : null}

      <Text style={ui.label}>{recents.length && !q ? 'Recent & common foods' : 'Common foods'}</Text>
      {local.length ? (
        <FoodList items={local} onPick={pick} />
      ) : (
        <Text style={ui.muted}>No matches in the quick list. Try searching online.</Text>
      )}
    </ScrollView>
  );
}

function FoodList({ items, onPick }: { items: FoodItem[]; onPick: (f: FoodItem) => void }) {
  return (
    <Card style={{ paddingVertical: 4 }}>
      {items.map((f, i) => (
        <Pressable
          key={`${f.name}-${i}`}
          onPress={() => onPick(f)}
          style={[s.row, i === items.length - 1 && { borderBottomWidth: 0 }]}
        >
          <View style={{ flex: 1 }}>
            <Text style={s.rowName}>{f.name}</Text>
            <Text style={ui.muted}>{f.serving}</Text>
          </View>
          <Text style={s.rowKcal}>{f.calories} kcal</Text>
        </Pressable>
      ))}
    </Card>
  );
}

const s = StyleSheet.create({
  page: { padding: 20, gap: 12, paddingBottom: 60 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  total: { fontSize: 28, fontWeight: '700', color: colors.text },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 16, color: colors.text },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowName: { fontSize: 16, color: colors.text, fontWeight: '500' },
  rowKcal: { fontSize: 15, color: colors.text, fontWeight: '600' },
});
