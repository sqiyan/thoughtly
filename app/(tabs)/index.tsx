import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import BottomSheet from '@gorhom/bottom-sheet';
import { router } from 'expo-router';
import { useThoughtStore } from '../../src/store/thoughtStore';
import { useSettingsStore } from '../../src/store/settingsStore';
import { BubblePool } from '../../src/components/BubblePool';
import { ThoughtInput } from '../../src/components/ThoughtInput';
import { COLORS } from '../../src/constants/colors';
import { Thought, ThoughtLabel } from '../../src/types';
import { isReviewTimeReached } from '../../src/utils/dates';

export default function TodayScreen() {
  const thoughts = useThoughtStore(s => s.thoughts);
  const addThought = useThoughtStore(s => s.addThought);
  const { reviewHour, reviewMinute } = useSettingsStore(s => s);
  const bottomSheetRef = useRef<BottomSheet>(null);

  const [reviewAvailable, setReviewAvailable] = useState(
    () => isReviewTimeReached(reviewHour, reviewMinute)
  );

  useEffect(() => {
    const check = () => setReviewAvailable(isReviewTimeReached(reviewHour, reviewMinute));
    check();
    const interval = setInterval(check, 30_000);
    return () => clearInterval(interval);
  }, [reviewHour, reviewMinute]);

  const handleBubblePress = (thought: Thought) => {
    // TODO: open thought detail sheet in a future iteration
  };

  const handleAddThought = (text: string, label: ThoughtLabel) => {
    addThought(text, label);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hey there 👋</Text>
          <Text style={styles.count}>
            {thoughts.length === 0
              ? 'No thoughts yet today'
              : `${thoughts.length} thought${thoughts.length === 1 ? '' : 's'} floating`}
          </Text>
        </View>
        {reviewAvailable && thoughts.length > 0 && (
          <TouchableOpacity
            style={styles.reviewBtn}
            onPress={() => router.push('/review')}
          >
            <Text style={styles.reviewBtnText}>Review 🌙</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Bubble pool */}
      <BubblePool thoughts={thoughts} onBubblePress={handleBubblePress} />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => bottomSheetRef.current?.expand()}
        activeOpacity={0.85}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* Thought input bottom sheet */}
      <ThoughtInput
        bottomSheetRef={bottomSheetRef}
        onSubmit={handleAddThought}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  greeting: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
  },
  count: {
    fontSize: 13,
    color: COLORS.textLight,
    marginTop: 2,
  },
  reviewBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  reviewBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  fab: {
    position: 'absolute',
    bottom: 28,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  fabText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '300',
    lineHeight: 36,
  },
});
