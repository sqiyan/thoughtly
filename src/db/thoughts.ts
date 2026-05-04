import { getDb } from './database';
import { Thought } from '../types';

export async function insertThought(thought: Thought): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO thoughts
       (id, text, label, status, created_at, scheduled_for, completed_at,
        dismissed_at, delayed_until, archived_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      thought.id, thought.text, thought.label, thought.status,
      thought.createdAt, thought.scheduledFor,
      thought.completedAt, thought.dismissedAt, thought.delayedUntil,
      thought.archivedAt, thought.updatedAt,
    ]
  );
}

export async function getThoughtsForDate(date: string): Promise<Thought[]> {
  const db = await getDb();
  const now = new Date().toISOString();
  const rows = await db.getAllAsync<Record<string, string>>(
    `SELECT * FROM thoughts
     WHERE scheduled_for = ?
       AND status = 'active'
       AND (delayed_until IS NULL OR delayed_until <= ?)
     ORDER BY created_at ASC`,
    [date, now]
  );
  return rows.map(rowToThought);
}

export async function updateThought(id: string, patch: Partial<Thought>): Promise<void> {
  const db = await getDb();
  const fields: string[] = [];
  const values: (string | null)[] = [];

  if (patch.status !== undefined)       { fields.push('status = ?');        values.push(patch.status); }
  if (patch.completedAt !== undefined)  { fields.push('completed_at = ?');  values.push(patch.completedAt); }
  if (patch.dismissedAt !== undefined)  { fields.push('dismissed_at = ?');  values.push(patch.dismissedAt); }
  if (patch.delayedUntil !== undefined) { fields.push('delayed_until = ?'); values.push(patch.delayedUntil); }
  if (patch.scheduledFor !== undefined) { fields.push('scheduled_for = ?'); values.push(patch.scheduledFor); }
  if (patch.archivedAt !== undefined)   { fields.push('archived_at = ?');   values.push(patch.archivedAt); }

  fields.push('updated_at = ?');
  values.push(new Date().toISOString());
  values.push(id);

  await db.runAsync(`UPDATE thoughts SET ${fields.join(', ')} WHERE id = ?`, values);
}

export async function getAllThoughts(limit = 300): Promise<Thought[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Record<string, string>>(
    `SELECT * FROM thoughts
     WHERE status NOT IN ('archived')
     ORDER BY created_at DESC
     LIMIT ?`,
    [limit]
  );
  return rows.map(rowToThought);
}

export async function archiveExpiredThoughts(): Promise<void> {
  const db = await getDb();
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  await db.runAsync(
    `UPDATE thoughts
     SET status = 'archived', archived_at = ?
     WHERE status = 'completed' AND completed_at < ?`,
    [new Date().toISOString(), thirtyDaysAgo]
  );
}

function rowToThought(row: Record<string, string>): Thought {
  return {
    id: row.id,
    text: row.text,
    label: row.label as Thought['label'],
    status: row.status as Thought['status'],
    createdAt: row.created_at,
    scheduledFor: row.scheduled_for,
    completedAt: row.completed_at ?? null,
    dismissedAt: row.dismissed_at ?? null,
    delayedUntil: row.delayed_until ?? null,
    archivedAt: row.archived_at ?? null,
    updatedAt: row.updated_at,
  };
}
