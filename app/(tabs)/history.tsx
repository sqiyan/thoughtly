import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useThoughtStore } from '../../src/store/thoughtStore';
import { LabelBadge } from '../../src/components/LabelBadge';
import { COLORS } from '../../src/constants/colors';
import { Thought, ThoughtLabel } from '../../src/types';
import { todayKey, keyToDisplayDate } from '../../src/utils/dates';

function StatCard({ emoji, value, label }: { emoji: string; value: number; label: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const STATUS_DISPLAY: Record<string, { emoji: string; color: string }> = {
  active:    { emoji: '💭', color: COLORS.textLight },
  completed: { emoji: '✅', color: COLORS.actions.complete },
  dismissed: { emoji: '✕',  color: COLORS.actions.dismiss },
  delayed:   { emoji: '⏰', color: COLORS.actions.delay },
};

export default function HistoryScreen() {
  const allThoughts = useThoughtStore(s => s.allThoughts);
  const today = todayKey();

  const stats = useMemo(() => {
    const todayThoughts = allThoughts.filter(t => t.scheduledFor === today);
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const weekThoughts = allThoughts.filter(t => t.createdAt.slice(0, 10) >= weekAgo);

    const labelCounts: Record<ThoughtLabel, number> = {
      idea: 0, task: 0, reminder: 0, question: 0,
    };
    allThoughts.forEach(t => { labelCounts[t.label] = (labelCounts[t.label] ?? 0) + 1; });

    return { todayCount: todayThoughts.length, weekCount: weekThoughts.length, labelCounts };
  }, [allThoughts, today]);

  // Group thoughts by scheduledFor date
  const grouped = useMemo(() => {
    const map: Record<string, Thought[]> = {};
    allThoughts.forEach(t => {
      const key = t.scheduledFor;
      if (!map[key]) map[key] = [];
      map[key].push(t);
    });
    return Object.entries(map).sort(([a], [b]) => b.localeCompare(a));
  }, [allThoughts]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Stats section */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Your stats ✨</Text>
          <View style={styles.statsRow}>
            <StatCard emoji="💭" value={stats.todayCount} label="Today" />
            <StatCard emoji="📅" value={stats.weekCount} label="This week" />
          </View>
          <View style={styles.labelStats}>
            {(Object.entries(stats.labelCounts) as [ThoughtLabel, number][]).map(([label, count]) => (
              <View key={label} style={styles.labelStatRow}>
                <LabelBadge label={label} showName size="md" />
                <Text style={styles.labelCount}>{count}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* History section */}
        <View style={styles.historySection}>
          <Text style={styles.sectionTitle}>Past thoughts 📖</Text>
          {grouped.length === 0 ? (
            <View style={styles.emptyHistory}>
              <Text style={styles.emptyText}>No history yet. Start capturing thoughts!</Text>
            </View>
          ) : (
            grouped.map(([dateKey, thoughts]) => (
              <View key={dateKey} style={styles.dayGroup}>
                <Text style={styles.dayLabel}>{keyToDisplayDate(dateKey)}</Text>
                {thoughts.map(thought => {
                  const s = STATUS_DISPLAY[thought.status] ?? STATUS_DISPLAY.active;
                  return (
                    <View key={thought.id} style={styles.thoughtRow}>
                      <Text style={styles.thoughtStatusEmoji}>{s.emoji}</Text>
                      <View style={styles.thoughtRowBody}>
                        <Text style={styles.thoughtRowText} numberOfLines={2}>
                          {thought.text}
                        </Text>
                        <LabelBadge label={thought.label} />
                      </View>
                    </View>
                  );
                })}
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  statsSection: {
    padding: 20,
    gap: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statEmoji: {
    fontSize: 24,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textLight,
    fontWeight: '500',
  },
  labelStats: {
    gap: 10,
  },
  labelStatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  labelCount: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  historySection: {
    padding: 20,
    gap: 16,
    paddingBottom: 40,
  },
  emptyHistory: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    color: COLORS.textLight,
    fontSize: 14,
  },
  dayGroup: {
    gap: 8,
  },
  dayLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textLight,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 8,
  },
  thoughtRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  thoughtStatusEmoji: {
    fontSize: 16,
    marginTop: 2,
  },
  thoughtRowBody: {
    flex: 1,
    gap: 6,
  },
  thoughtRowText: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
  },
});
