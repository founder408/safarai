export const CITIES = [
  { id: 'Samarqand', name: 'Samarkand', country: 'Uzbekistan', flag: '🇺🇿' },
  { id: 'Buxoro', name: 'Bukhara', country: 'Uzbekistan', flag: '🇺🇿' },
  { id: 'Xiva', name: 'Khiva', country: 'Uzbekistan', flag: '🇺🇿' },
  { id: 'Toshkent', name: 'Tashkent', country: 'Uzbekistan', flag: '🇺🇿' },
  { id: 'Almaty', name: 'Almaty', country: 'Kazakhstan', flag: '🇰🇿' },
  { id: 'Bishkek', name: 'Bishkek', country: 'Kyrgyzstan', flag: '🇰🇬' },
];

export const MORE_CITIES = [
  { id: 'Farg\'ona', name: 'Fergana', country: 'Uzbekistan', flag: '🇺🇿' },
  { id: 'Nukus', name: 'Nukus', country: 'Uzbekistan', flag: '🇺🇿' },
  { id: 'Astana', name: 'Astana', country: 'Kazakhstan', flag: '🇰🇿' },
];

export const CITY_FROM_PARAM = {
  samarqand: 'Samarqand',
  samarkand: 'Samarqand',
  buxoro: 'Buxoro',
  bukhara: 'Buxoro',
  xiva: 'Xiva',
  khiva: 'Xiva',
  toshkent: 'Toshkent',
  tashkent: 'Toshkent',
  almaty: 'Almaty',
  bishkek: 'Bishkek',
  fargona: 'Farg\'ona',
  fergana: 'Farg\'ona',
  nukus: 'Nukus',
  astana: 'Astana',
};

export const DURATIONS = [1, 2, 3, 5, 7, 10];

export const BUDGETS = [
  { id: 'budget', range: '$20–40/day' },
  { id: 'mid', range: '$40–80/day' },
  { id: 'luxury', range: '$80+/day' },
];

export const INTERESTS = [
  { id: 'history' },
  { id: 'food' },
  { id: 'adventure' },
  { id: 'culture' },
  { id: 'shopping' },
  { id: 'nightlife' },
  { id: 'nature' },
  { id: 'architecture' },
];

export function resolveCityFromParam(param) {
  if (!param) return 'Samarqand';
  return (
    CITY_FROM_PARAM[param.toLowerCase()] ||
    CITIES.find((c) => c.id.toLowerCase() === param.toLowerCase())?.id ||
    MORE_CITIES.find((c) => c.id.toLowerCase() === param.toLowerCase())?.id ||
    'Samarqand'
  );
}

export function getCityDisplayName(cityId) {
  const city =
    CITIES.find((c) => c.id === cityId) ||
    MORE_CITIES.find((c) => c.id === cityId);
  return city?.name || cityId;
}

export { buildUserPlanMessage } from '../../i18n/translations.js';
