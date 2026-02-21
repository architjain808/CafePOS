
import { Order, MenuItem, Charge } from './types';

// Extend window for Electron API
declare global {
  interface Window {
    electronAPI?: {
      saveData: (key: string, data: any) => Promise<boolean>;
      loadData: (key: string) => Promise<any>;
      print: () => void;
    };
  }
}

export const DataService = {
  async saveOrders(orders: Order[]) {
    if (window.electronAPI) {
      return await window.electronAPI.saveData('orders', orders);
    }
    localStorage.setItem('pos_orders', JSON.stringify(orders));
    return true;
  },

  async loadOrders(): Promise<Order[]> {
    if (window.electronAPI) {
      const data = await window.electronAPI.loadData('orders');
      return data || [];
    }
    const saved = localStorage.getItem('pos_orders');
    return saved ? JSON.parse(saved) : [];
  },

  async saveMenu(menu: MenuItem[]) {
    if (window.electronAPI) {
      return await window.electronAPI.saveData('menu', menu);
    }
    localStorage.setItem('pos_menu', JSON.stringify(menu));
    return true;
  },

  async loadMenu(): Promise<MenuItem[] | null> {
    if (window.electronAPI) {
      return await window.electronAPI.loadData('menu');
    }
    const saved = localStorage.getItem('pos_menu');
    return saved ? JSON.parse(saved) : null;
  },

  async saveCategories(categories: string[]) {
    if (window.electronAPI) {
      return await window.electronAPI.saveData('categories', categories);
    }
    localStorage.setItem('pos_categories', JSON.stringify(categories));
    return true;
  },

  async loadCategories(): Promise<string[] | null> {
    if (window.electronAPI) {
      return await window.electronAPI.loadData('categories');
    }
    const saved = localStorage.getItem('pos_categories');
    return saved ? JSON.parse(saved) : null;
  },

  async saveCharges(charges: Charge[]) {
    if (window.electronAPI) {
      return await window.electronAPI.saveData('charges', charges);
    }
    localStorage.setItem('pos_charges', JSON.stringify(charges));
    return true;
  },

  async loadCharges(): Promise<Charge[] | null> {
    if (window.electronAPI) {
      return await window.electronAPI.loadData('charges');
    }
    const saved = localStorage.getItem('pos_charges');
    return saved ? JSON.parse(saved) : null;
  }
};
