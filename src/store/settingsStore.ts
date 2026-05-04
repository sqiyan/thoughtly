import { create } from 'zustand';
import { AppSettings } from '../types';
import { loadSettings, saveSetting } from '../db/settings';

interface SettingsState extends AppSettings {
  isLoading: boolean;
  initialize: () => Promise<void>;
  setReviewTime: (hour: number, minute: number) => Promise<void>;
  setNotificationsEnabled: (enabled: boolean) => Promise<void>;
  setNotificationIdentifier: (id: string | null) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>(set => ({
  reviewHour: 21,
  reviewMinute: 0,
  notificationsEnabled: false,
  notificationIdentifier: null,
  isLoading: false,

  initialize: async () => {
    set({ isLoading: true });
    const settings = await loadSettings();
    set({ ...settings, isLoading: false });
  },

  setReviewTime: async (hour, minute) => {
    set({ reviewHour: hour, reviewMinute: minute });
    await saveSetting('reviewHour', String(hour));
    await saveSetting('reviewMinute', String(minute));
  },

  setNotificationsEnabled: async enabled => {
    set({ notificationsEnabled: enabled });
    await saveSetting('notificationsEnabled', String(enabled));
  },

  setNotificationIdentifier: async id => {
    set({ notificationIdentifier: id });
    await saveSetting('notificationIdentifier', id ?? '');
  },
}));
