export function todayKey(): string {
  const d = new Date();
  return formatKey(d);
}

export function tomorrowKey(): string {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return formatKey(d);
}

export function dateToKey(date: Date): string {
  return formatKey(date);
}

export function addDaysToKey(dateKey: string, days: number): string {
  const [year, month, day] = dateKey.split('-').map(Number);
  const d = new Date(year, month - 1, day + days);
  return formatKey(d);
}

export function keyToDisplayDate(key: string): string {
  const [year, month, day] = key.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  const today = todayKey();
  const yesterday = addDaysToKey(today, -1);
  if (key === today) return 'Today';
  if (key === yesterday) return 'Yesterday';
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function isReviewTimeReached(hour: number, minute: number): boolean {
  const now = new Date();
  const reviewMinutes = hour * 60 + minute;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  return nowMinutes >= reviewMinutes;
}

export function formatTime(isoString: string): string {
  const d = new Date(isoString);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

function formatKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
