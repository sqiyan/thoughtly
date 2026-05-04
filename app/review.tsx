import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Modal,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { useReviewSession } from '../src/hooks/useReviewSession';
import { useThoughtStore } from '../src/store/thoughtStore';
import { ReviewCard, ReviewAction } from '../src/components/ReviewCard';
import { COLORS } from '../src/constants/colors';
import { Thought } from '../src/types';
import { dateToKey } from '../src/utils/dates';
import { shouldSplitReview } from '../src/utils/overflow';

export default function ReviewScreen() {
  const { thoughts, actionedCount, totalCount, isDone } = useReviewSession();
  const completeThought = useThoughtStore(s => s.completeThought);
  const dismissThought = useThoughtStore(s => s.dismissThought);
  const delayThought = useThoughtStore(s => s.delayThought);
  const delayThoughtTomorrow = useThoughtStore(s => s.delayThoughtTomorrow);

  const [deadlineThought, setDeadlineThought] = useState<Thought | null>(null);
  const [deadlineDate, setDeadlineDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const progress = totalCount > 0 ? actionedCount / totalCount : 0;

  const handleAction = (action: ReviewAction, thought: Thought) => {
    switch (action) {
      case 'complete':
        completeThought(thought.id);
        break;
      case 'dismiss':
        dismissThought(thought.id);
        break;
      case 'tomorrow':
        delayThoughtTomorrow(thought.id);
        break;
      case 'deadline':
        setDeadlineThought(thought);
        setDeadlineDate(new Date());
        setShowDatePicker(true);
        break;
    }
  };

  const handleDeadlineConfirm = () => {
    if (!deadlineThought) return;
    delayThought(deadlineThought.id, dateToKey(deadlineDate));
    setShowDatePicker(false);
    setDeadlineThought(null);
  };

  if (isDone && totalCount > 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.doneContainer}>
          <Text style={styles.doneEmoji}>🎉</Text>
          <Text style={styles.doneTitle}>Mind cleared!</Text>
          <Text style={styles.doneSubtitle}>
            You reviewed {totalCount} thought{totalCount === 1 ? '' : 's'} today. Well done!
          </Text>
          <TouchableOpacity style={styles.doneBtn} onPress={() => router.back()}>
            <Text style={styles.doneBtnText}>Back to today</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Text style={styles.closeBtnText}>✕</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.title}>Today's train of thoughts!</Text>
          <Text style={styles.subtitle}>
            {actionedCount} of {totalCount} reviewed
          </Text>
        </View>
        <View style={styles.closeBtn} />
      </View>

      {/* Progress bar */}
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>

      {/* Overflow hint */}
      {shouldSplitReview(totalCount) && actionedCount === 0 && (
        <View style={styles.overflowBanner}>
          <Text style={styles.overflowText}>
            Wow, you had a lot on your mind today! 🌊 Take it easy — tackle what you can!
          </Text>
        </View>
      )}

      {/* Cards */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {thoughts.map(thought => (
          <ReviewCard
            key={thought.id}
            thought={thought}
            onAction={handleAction}
          />
        ))}
        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Deadline date picker modal */}
      {showDatePicker && (
        <Modal transparent animationType="fade">
          <View style={styles.pickerOverlay}>
            <View style={styles.pickerCard}>
              <Text style={styles.pickerTitle}>Set a deadline 📅</Text>
              <DateTimePicker
                value={deadlineDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                minimumDate={new Date()}
                onChange={(_, date) => date && setDeadlineDate(date)}
                style={styles.datePicker}
              />
              <View style={styles.pickerActions}>
                <TouchableOpacity
                  style={styles.pickerCancelBtn}
                  onPress={() => setShowDatePicker(false)}
                >
                  <Text style={styles.pickerCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.pickerConfirmBtn}
                  onPress={handleDeadlineConfirm}
                >
                  <Text style={styles.pickerConfirmText}>Set deadline</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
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
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  closeBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    fontSize: 16,
    color: COLORS.textLight,
    fontWeight: '600',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 2,
  },
  progressBar: {
    height: 4,
    backgroundColor: COLORS.border,
    marginHorizontal: 20,
    borderRadius: 2,
  },
  progressFill: {
    height: 4,
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },
  overflowBanner: {
    backgroundColor: '#FFF3CD',
    marginHorizontal: 20,
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
  },
  overflowText: {
    fontSize: 13,
    color: '#856404',
    lineHeight: 18,
  },
  scrollContent: {
    paddingTop: 12,
  },
  doneContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    gap: 12,
  },
  doneEmoji: {
    fontSize: 64,
  },
  doneTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
  },
  doneSubtitle: {
    fontSize: 16,
    color: COLORS.textLight,
    textAlign: 'center',
    lineHeight: 24,
  },
  doneBtn: {
    marginTop: 16,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 20,
  },
  doneBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  pickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 24,
    width: '85%',
    alignItems: 'center',
    gap: 16,
  },
  pickerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
  },
  datePicker: {
    width: '100%',
  },
  pickerActions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  pickerCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  pickerCancelText: {
    color: COLORS.textLight,
    fontWeight: '600',
  },
  pickerConfirmBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: COLORS.primary,
  },
  pickerConfirmText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
