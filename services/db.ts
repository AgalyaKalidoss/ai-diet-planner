
import { UserProfile, DailyIntake, Meal, ChatMessage } from '../types';

const STORAGE_KEY = 'nutriai_db';

// Helper to get raw data from localStorage
const getStore = () => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : { users: {}, intakes: {}, chats: {}, session: null };
};

// Helper to save data to localStorage
const saveStore = (store: any) => localStorage.setItem(STORAGE_KEY, JSON.stringify(store));

export const db = {
  // Authentication session management
  getCurrentSession: () => getStore().session,
  logout: () => {
    const store = getStore();
    store.session = null;
    saveStore(store);
  },
  
  // User profile operations
  saveUserProfile: async (profile: UserProfile) => {
    const store = getStore();
    store.users[profile.uid] = profile;
    saveStore(store);
    return profile;
  },
  getUserProfile: async (uid: string): Promise<UserProfile | null> => {
    return getStore().users[uid] || null;
  },
  updateUserProfile: async (uid: string, updates: Partial<UserProfile>) => {
    const store = getStore();
    if (store.users[uid]) {
      store.users[uid] = { ...store.users[uid], ...updates };
      saveStore(store);
      return store.users[uid];
    }
    return null;
  },
  
  // Daily food intake operations
  getIntake: async (uid: string, date: string): Promise<DailyIntake> => {
    const store = getStore();
    const key = `${uid}_${date}`;
    if (!store.intakes[key]) {
      store.intakes[key] = { date, meals: [], water: 0 };
      saveStore(store);
    }
    return store.intakes[key];
  },
  addMeal: async (uid: string, date: string, meal: Meal) => {
    const store = getStore();
    const key = `${uid}_${date}`;
    if (!store.intakes[key]) store.intakes[key] = { date, meals: [], water: 0 };
    store.intakes[key].meals.push(meal);
    saveStore(store);
  },
  deleteMeal: async (uid: string, date: string, mealId: string) => {
    const store = getStore();
    const key = `${uid}_${date}`;
    if (store.intakes[key]) {
      store.intakes[key].meals = store.intakes[key].meals.filter((m: Meal) => m.id !== mealId);
      saveStore(store);
    }
  },
  
  // Chat history operations
  getChatHistory: async (uid: string): Promise<ChatMessage[]> => {
    return getStore().chats[uid] || [];
  },
  saveChatHistory: async (uid: string, messages: ChatMessage[]) => {
    const store = getStore();
    store.chats[uid] = messages;
    saveStore(store);
  },
  
  // Global maintenance
  clearAll: async () => {
    localStorage.removeItem(STORAGE_KEY);
  },

  // Simulated internal auth methods
  _register: (user: any) => {
    const store = getStore();
    store.session = user;
    saveStore(store);
  },
  _login: (user: any) => {
    const store = getStore();
    store.session = user;
    saveStore(store);
  }
};
