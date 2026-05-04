import { getDb } from './database';
import { AppSettings } from '../types';

const DEFAULTS: AppSettings = {
  reviewHour: 21,
  reviewMinute: 0,
  notificationsEnabled: false,
  notificationIdentifier: null,
};

export async function loadSettings(): Promise<AppSettings> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ key: string; value: string }>(
    'SELECT key, value FROM settings'
  );
  const map: Record<string, string> = {};
  rows.forEach(r => { map[r.key] = r.value; });

  return {
    reviewHour: map.reviewHour ? parseInt(map.reviewHour, 10) : DEFAULTS.reviewHour,
    reviewMinute: map.reviewMinute ? parseInt(map.reviewMinute, 10) : DEFAULTS.reviewMinute,
    notificationsEnabled: map.notificationsEnabled === 'true',
    notificationIdentifier: map.notificationIdentifier || null,
  };
}

export async function saveSetting(key: string, value: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
    [key, value]
  );
}
