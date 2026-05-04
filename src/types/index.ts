export type ThoughtLabel = 'idea' | 'task' | 'reminder' | 'question';

export type ThoughtStatus = 'active' | 'completed' | 'dismissed' | 'delayed' | 'archived';

export interface Thought {
  id: string;
  text: string;
  label: ThoughtLabel;
  status: ThoughtStatus;
  createdAt: string;          // ISO 8601
  scheduledFor: string;       // YYYY-MM-DD — which day this appears in
  completedAt: string | null;
  dismissedAt: string | null;
  delayedUntil: string | null;
  archivedAt: string | null;
  updatedAt: string;
}

export interface AppSettings {
  reviewHour: number;         // 0–23, default 21
  reviewMinute: number;       // 0–59, default 0
  notificationsEnabled: boolean;
  notificationIdentifier: string | null;
}
