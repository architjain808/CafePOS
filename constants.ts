import { MenuItem } from './types';

// Theme Colors based on The 5th Palate branding
export const THEME = {
  primary: '#D60000', // Red
  secondary: '#F4C430', // Gold
  dark: '#1a1a1a',
  light: '#ffffff',
  accent: '#FFA500'
};

export const CATEGORIES = [
  "Momo (Steam)", "Momo (Fried)", "Momo (Pan Fried)", "Momo (Kurkure)", 
  "Momo (Chilli)", "Momo (Jhol)", "Noodles", "Rice", "Snacks", 
  "Spring Roll", "Soups", "Thukpa", "Dry & Gravy"
];

// Helper to generate IDs
const generateId = (prefix: string, index: number) => `${prefix}-${index}`;

export const MENU_ITEMS: MenuItem[] = [
  // Steam Momo
  { id: 'stm-1', name: 'Veg Steam Momo', category: 'Momo (Steam)', price: 50, type: 'VEG' },
  { id: 'stm-2', name: 'Soya Steam Momo', category: 'Momo (Steam)', price: 50, type: 'VEG' },
  { id: 'stm-3', name: 'Paneer Steam Momo', category: 'Momo (Steam)', price: 70, type: 'VEG' },
  { id: 'stm-4', name: 'Chicken Steam Momo', category: 'Momo (Steam)', price: 70, type: 'NON-VEG' },

  // Fried Momo
  { id: 'fry-1', name: 'Veg Fried Momo', category: 'Momo (Fried)', price: 60, type: 'VEG' },
  { id: 'fry-2', name: 'Soya Fried Momo', category: 'Momo (Fried)', price: 60, type: 'VEG' },
  { id: 'fry-3', name: 'Paneer Fried Momo', category: 'Momo (Fried)', price: 80, type: 'VEG' },
  { id: 'fry-4', name: 'Chicken Fried Momo', category: 'Momo (Fried)', price: 80, type: 'NON-VEG' },

  // Pan Fried
  { id: 'pf-1', name: 'Veg Pan Fried Momo', category: 'Momo (Pan Fried)', price: 60, type: 'VEG' },
  { id: 'pf-2', name: 'Chicken Pan Fried Momo', category: 'Momo (Pan Fried)', price: 80, type: 'NON-VEG' },

  // Kurkure
  { id: 'kur-1', name: 'Veg Kurkure Momo', category: 'Momo (Kurkure)', price: 70, type: 'VEG' },
  { id: 'kur-2', name: 'Chicken Kurkure Momo', category: 'Momo (Kurkure)', price: 90, type: 'NON-VEG' },

  // Chilli Gravy
  { id: 'cg-1', name: 'Veg Chilli Gravy Momo', category: 'Momo (Chilli)', price: 80, type: 'VEG' },
  { id: 'cg-2', name: 'Chicken Chilli Gravy Momo', category: 'Momo (Chilli)', price: 100, type: 'NON-VEG' },

  // Jhol
  { id: 'jh-1', name: 'Veg Jhol Momo', category: 'Momo (Jhol)', price: 160, type: 'VEG' },
  { id: 'jh-2', name: 'Chicken Jhol Momo', category: 'Momo (Jhol)', price: 190, type: 'NON-VEG' },

  // Noodles
  { id: 'ndl-1', name: 'Veg Noodles', category: 'Noodles', price: 120, type: 'VEG' },
  { id: 'ndl-2', name: 'Egg Noodles', category: 'Noodles', price: 140, type: 'EGG' },
  { id: 'ndl-3', name: 'Paneer Noodles', category: 'Noodles', price: 170, type: 'VEG' },
  { id: 'ndl-4', name: 'Chicken Noodles', category: 'Noodles', price: 170, type: 'NON-VEG' },
  { id: 'ndl-5', name: 'Chilli Garlic Noodle (Veg)', category: 'Noodles', price: 130, type: 'VEG' },
  { id: 'ndl-6', name: 'Hakka Noodle (Chicken)', category: 'Noodles', price: 180, type: 'NON-VEG' },

  // Rice
  { id: 'rice-1', name: 'Veg Fried Rice', category: 'Rice', price: 120, type: 'VEG' },
  { id: 'rice-2', name: 'Chicken Fried Rice', category: 'Rice', price: 170, type: 'NON-VEG' },
  { id: 'rice-3', name: 'Schezwan Fried Rice (Veg)', category: 'Rice', price: 130, type: 'VEG' },

  // Snacks
  { id: 'snk-1', name: 'French Fries', category: 'Snacks', price: 80, type: 'VEG' },
  { id: 'snk-2', name: 'Peri Peri Fries', category: 'Snacks', price: 90, type: 'VEG' },
  { id: 'snk-3', name: 'Chilli Potato', category: 'Snacks', price: 130, type: 'VEG' },
  { id: 'snk-4', name: 'Honey Chilli Potato', category: 'Snacks', price: 140, type: 'VEG' },
  { id: 'snk-5', name: 'Crispy Corn', category: 'Snacks', price: 140, type: 'VEG' },

  // Spring Roll
  { id: 'sr-1', name: 'Veg Spring Roll', category: 'Spring Roll', price: 110, type: 'VEG' },
  { id: 'sr-2', name: 'Chicken Spring Roll', category: 'Spring Roll', price: 150, type: 'NON-VEG' },

  // Soups
  { id: 'soup-1', name: 'Manchow Soup (Veg)', category: 'Soups', price: 110, type: 'VEG' },
  { id: 'soup-2', name: 'Manchow Soup (Chick)', category: 'Soups', price: 130, type: 'NON-VEG' },
  { id: 'soup-3', name: 'Hot & Sour (Veg)', category: 'Soups', price: 120, type: 'VEG' },
  
  // Thukpa
  { id: 'thk-1', name: 'Veg Thukpa', category: 'Thukpa', price: 100, type: 'VEG' },
  { id: 'thk-2', name: 'Chicken Thukpa', category: 'Thukpa', price: 140, type: 'NON-VEG' },

  // Dry & Gravy
  { id: 'dg-1', name: 'Veg Manchurian (Dry)', category: 'Dry & Gravy', price: 150, type: 'VEG' },
  { id: 'dg-2', name: 'Veg Manchurian (Gravy)', category: 'Dry & Gravy', price: 170, type: 'VEG' },
  { id: 'dg-3', name: 'Chilli Chicken (Dry)', category: 'Dry & Gravy', price: 170, type: 'NON-VEG' },
  { id: 'dg-4', name: 'Chilli Chicken (Gravy)', category: 'Dry & Gravy', price: 190, type: 'NON-VEG' },
];