import type { Meal } from './types';

export const meals: { key: Meal; label: string; icon: string }[] = [
  { key: 'breakfast', label: 'Breakfast', icon: 'coffee-outline' },
  { key: 'lunch', label: 'Lunch', icon: 'silverware-fork-knife' },
  { key: 'dinner', label: 'Dinner', icon: 'food-variant' },
  { key: 'snack', label: 'Snacks', icon: 'cookie-outline' },
];

export type FoodItem = { name: string; serving: string; calories: number };

// Approximate calories per typical serving.
export const commonFoods: FoodItem[] = [
  { name: 'White rice', serving: '1 cup cooked', calories: 205 },
  { name: 'Brown rice', serving: '1 cup cooked', calories: 215 },
  { name: 'Garlic fried rice (sinangag)', serving: '1 cup', calories: 270 },
  { name: 'Pandesal', serving: '1 piece', calories: 120 },
  { name: 'Bread, whole wheat', serving: '1 slice', calories: 80 },
  { name: 'Bread, white', serving: '1 slice', calories: 75 },
  { name: 'Oatmeal', serving: '1 cup cooked', calories: 160 },
  { name: 'Egg, boiled', serving: '1 large', calories: 78 },
  { name: 'Egg, fried', serving: '1 large', calories: 90 },
  { name: 'Chicken breast, grilled', serving: '100 g', calories: 165 },
  { name: 'Chicken adobo', serving: '1 cup', calories: 400 },
  { name: 'Pork adobo', serving: '1 cup', calories: 480 },
  { name: 'Sinigang na baboy', serving: '1 bowl', calories: 280 },
  { name: 'Tinola', serving: '1 bowl', calories: 220 },
  { name: 'Lumpiang shanghai', serving: '1 piece', calories: 70 },
  { name: 'Pancit canton', serving: '1 cup', calories: 330 },
  { name: 'Tocino', serving: '100 g', calories: 330 },
  { name: 'Longganisa', serving: '1 link', calories: 150 },
  { name: 'Tapa (beef)', serving: '100 g', calories: 250 },
  { name: 'Fried fish (bangus)', serving: '100 g', calories: 220 },
  { name: 'Salmon, baked', serving: '100 g', calories: 210 },
  { name: 'Tuna, canned in water', serving: '1 can (140 g)', calories: 160 },
  { name: 'Ground beef, cooked', serving: '100 g', calories: 250 },
  { name: 'Steak', serving: '150 g', calories: 380 },
  { name: 'Spaghetti with meat sauce', serving: '1 cup', calories: 330 },
  { name: 'Pizza', serving: '1 slice', calories: 285 },
  { name: 'Hamburger', serving: '1 burger', calories: 350 },
  { name: 'Cheeseburger', serving: '1 burger', calories: 450 },
  { name: 'French fries', serving: 'medium', calories: 365 },
  { name: 'Fried chicken', serving: '1 piece', calories: 320 },
  { name: 'Hot dog', serving: '1 with bun', calories: 290 },
  { name: 'Sandwich, turkey', serving: '1 sandwich', calories: 320 },
  { name: 'Peanut butter', serving: '1 tbsp', calories: 95 },
  { name: 'Cheese, cheddar', serving: '1 slice', calories: 113 },
  { name: 'Yogurt, plain', serving: '1 cup', calories: 150 },
  { name: 'Greek yogurt', serving: '170 g', calories: 100 },
  { name: 'Milk, whole', serving: '1 cup', calories: 150 },
  { name: 'Milk, skim', serving: '1 cup', calories: 85 },
  { name: 'Coffee, black', serving: '1 cup', calories: 2 },
  { name: 'Coffee with milk & sugar', serving: '1 cup', calories: 70 },
  { name: '3-in-1 coffee', serving: '1 sachet', calories: 110 },
  { name: 'Soda', serving: '12 oz can', calories: 140 },
  { name: 'Orange juice', serving: '1 cup', calories: 110 },
  { name: 'Banana', serving: '1 medium', calories: 105 },
  { name: 'Apple', serving: '1 medium', calories: 95 },
  { name: 'Mango', serving: '1 cup sliced', calories: 100 },
  { name: 'Orange', serving: '1 medium', calories: 62 },
  { name: 'Grapes', serving: '1 cup', calories: 104 },
  { name: 'Avocado', serving: '1/2 fruit', calories: 120 },
  { name: 'Salad, garden (no dressing)', serving: '1 bowl', calories: 50 },
  { name: 'Ranch dressing', serving: '2 tbsp', calories: 130 },
  { name: 'Broccoli', serving: '1 cup', calories: 55 },
  { name: 'Sweet potato (kamote)', serving: '1 medium', calories: 112 },
  { name: 'Potato, baked', serving: '1 medium', calories: 160 },
  { name: 'Almonds', serving: '1 oz (23 nuts)', calories: 165 },
  { name: 'Protein shake', serving: '1 scoop', calories: 120 },
  { name: 'Granola bar', serving: '1 bar', calories: 190 },
  { name: 'Chips', serving: '1 oz', calories: 150 },
  { name: 'Chocolate bar', serving: '1 bar (45 g)', calories: 235 },
  { name: 'Ice cream', serving: '1/2 cup', calories: 140 },
  { name: 'Cookie', serving: '1 medium', calories: 150 },
  { name: 'Donut', serving: '1 glazed', calories: 260 },
  { name: 'Halo-halo', serving: '1 glass', calories: 350 },
  { name: 'Turon', serving: '1 piece', calories: 190 },
];

export type OnlineFood = { name: string; serving: string; calories: number };

/** Search Open Food Facts (free, no API key). Returns per-serving kcal when known, else per 100 g. */
export async function searchOnline(query: string): Promise<OnlineFood[]> {
  const url =
    'https://world.openfoodfacts.org/cgi/search.pl?search_simple=1&action=process&json=1&page_size=25' +
    '&fields=product_name,brands,serving_size,nutriments&search_terms=' +
    encodeURIComponent(query);
  const res = await fetch(url, { headers: { 'User-Agent': 'DailyWalk/1.0 (habit tracker app)' } });
  if (!res.ok) throw new Error(`Search failed (${res.status})`);
  const json = await res.json();
  const out: OnlineFood[] = [];
  for (const p of json.products ?? []) {
    const n = p.nutriments ?? {};
    const name = [p.product_name, p.brands?.split(',')[0]].filter(Boolean).join(' · ');
    if (!p.product_name) continue;
    if (n['energy-kcal_serving'] && p.serving_size) {
      out.push({ name, serving: p.serving_size, calories: Math.round(n['energy-kcal_serving']) });
    } else if (n['energy-kcal_100g']) {
      out.push({ name, serving: '100 g', calories: Math.round(n['energy-kcal_100g']) });
    }
  }
  return out;
}
