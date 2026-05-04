import { create } from 'zustand';
import { Thought, ThoughtLabel } from '../types';
import { todayKey, tomorrowKey } from '../utils/dates';
import {
  insertThought,
  getThoughtsForDate,
  updateThought,
  getAllThoughts,
  archiveExpiredThoughts,
} from '../db/thoughts';

function generateId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

interface ThoughtState {
  thoughts: Thought[];      // today's active thoughts (shown in bubble pool + review)
  allThoughts: Thought[];   // all non-archived (for history tab)
  isLoading: boolean;

  initialize: () => Promise<void>;
  addThought: (text: string, label: ThoughtLabel) => Promise<void>;
  completeThought: (id: string) => Promise<void>;
  dismissThought: (id: string) => Promise<void>;
  delayThought: (id: string, untilDate: string) => Promise<void>;
  delayThoughtTomorrow: (id: string) => Promise<void>;
}

export const useThoughtStore = create<ThoughtState>((set, get) => ({
  thoughts: [],
  allThoughts: [],
  isLoading: false,

  initialize: async () => {
    set({ isLoading: true });
    await archiveExpiredThoughts();
    const [thoughts, allThoughts] = await Promise.all([
      getThoughtsForDate(todayKey()),
      getAllThoughts(),
    ]);
    set({ thoughts, allThoughts, isLoading: false });
  },

  addThought: async (text: string, label: ThoughtLabel) => {
    const now = new Date().toISOString();
    const thought: Thought = {
      id: generateId(),
      text,
      label,
      status: 'active',
      createdAt: now,
      scheduledFor: todayKey(),
      completedAt: null,
      dismissedAt: null,
      delayedUntil: null,
      archivedAt: null,
      updatedAt: now,
    };
    // Optimistic update — UI sees it immediately
    set(state => ({
      thoughts: [...state.thoughts, thought],
      allThoughts: [thought, ...state.allThoughts],
    }));
    await insertThought(thought);
  },

  completeThought: async (id: string) => {
    const now = new Date().toISOString();
    set(state => ({
      thoughts: state.thoughts.filter(t => t.id !== id),
      allThoughts: state.allThoughts.map(t =>
        t.id === id ? { ...t, status: 'completed', completedAt: now } : t
      ),
    }));
    await updateThought(id, { status: 'completed', completedAt: now });
  },

  dismissThought: async (id: string) => {
    const now = new Date().toISOString();
    set(state => ({
      thoughts: state.thoughts.filter(t => t.id !== id),
      allThoughts: state.allThoughts.map(t =>
        t.id === id ? { ...t, status: 'dismissed', dismissedAt: now } : t
      ),
    }));
    await updateThought(id, { status: 'dismissed', dismissedAt: now });
  },

  delayThought: async (id: string, untilDate: string) => {
    set(state => ({
      thoughts: state.thoughts.filter(t => t.id !== id),
      allThoughts: state.allThoughts.map(t =>
        t.id === id ? { ...t, status: 'delayed', delayedUntil: untilDate, scheduledFor: untilDate } : t
      ),
    }));
    await updateThought(id, { status: 'delayed', delayedUntil: untilDate, scheduledFor: untilDate });
  },

  delayThoughtTomorrow: async (id: string) => {
    await get().delayThought(id, tomorrowKey());
  },
}));
