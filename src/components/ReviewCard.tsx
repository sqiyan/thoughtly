import React, { useRef } from 'react';
import { Animated, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Thought } from '../types';
import { COLORS, LABEL_EMOJIS } from '../constants/colors';
import { formatTime } from '../utils/dates';

export type ReviewAction = 'complete' | 'dismiss' | 'tomorrow' | 'deadline';

interface Props {
  thought: Thought;
  onAction: (action: ReviewAction, thought: Thought) => void;
}

export function ReviewCard({ thought, onAction }: Props) {
  const opacity = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  const handleAction = (action: ReviewAction) => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: -16,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onAction(action, thought);
    });
  };

  const borderColor = COLORS.labelBorders[thought.label];
  const bgColor = COLORS.labels[thought.label];

  return (
    <Animated.View style={[styles.card, { opacity, transform: [{ translateY }] }]}>
      <View style={[styles.labelStripe, { backgroundColor: borderColor }]} />

      <View style={styles.cardBody}>
        <View style={styles.meta}>
          <Text style={styles.emoji}>{LABEL_EMOJIS[thought.label]}</Text>
          <Text style={styles.time}>{formatTime(thought.createdAt)}</Text>
        </View>

        <Text style={styles.thoughtText}>{thought.text}</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: COLORS.actions.complete }]}
          onPress={() => handleAction('complete')}
        >
          <Text style={styles.actionEmoji}>✓</Text>
          <Text style={styles.actionText}>Done</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: COLORS.actions.dismiss }]}
          onPress={() => handleAction('dismiss')}
        >
          <Text style={styles.actionEmoji}>✕</Text>
          <Text style={styles.actionText}>Dismiss</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: COLORS.actions.delay }]}
          onPress={() => handleAction('tomorrow')}
        >
          <Text style={styles.actionEmoji}>⏰</Text>
          <Text style={styles.actionText}>Tomorrow</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: COLORS.actions.deadline }]}
          onPress={() => handleAction('deadline')}
        >
          <Text style={styles.actionEmoji}>📅</Text>
          <Text style={styles.actionText}>Deadline</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    marginHorizontal: 20,
    marginVertical: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  labelStripe: {
    height: 4,
  },
  cardBody: {
    padding: 20,
    gap: 10,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  emoji: {
    fontSize: 16,
  },
  time: {
    fontSize: 12,
    color: COLORS.textLight,
    fontWeight: '500',
  },
  thoughtText: {
    fontSize: 16,
    color: COLORS.text,
    lineHeight: 24,
    fontWeight: '400',
  },
  actions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  actionBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    gap: 2,
  },
  actionEmoji: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  actionText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
