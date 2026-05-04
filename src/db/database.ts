import * as SQLite from 'expo-sqlite';
import { CREATE_THOUGHTS_TABLE, CREATE_SETTINGS_TABLE } from './schema';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('thoughtly.db');
  await db.execAsync(CREATE_THOUGHTS_TABLE);
  await db.execAsync(CREATE_SETTINGS_TABLE);
  return db;
}
