import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ThoughtLabel } from '../types';
import { COLORS, LABEL_EMOJIS, LABEL_NAMES } from '../constants/colors';

interface Props {
  label: ThoughtLabel;
  showName?: boolean;
  size?: 'sm' | 'md';
}

export function LabelBadge({ label, showName = false, size = 'sm' }: Props) {
  const bg = COLORS.labels[label];
  const border = COLORS.labelBorders[label];
  const textColor = COLORS.labelDark[label];

  return (
    <View style={[styles.badge, { backgroundColor: bg, borderColor: border }, size === 'md' && styles.badgeMd]}>
      <Text style={styles.emoji}>{LABEL_EMOJIS[label]}</Text>
      {showName && (
        <Text style={[styles.name, { color: textColor }, size === 'md' && styles.nameMd]}>
          {LABEL_NAMES[label]}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    gap: 4,
  },
  badgeMd: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  emoji: {
    fontSize: 12,
  },
  name: {
    fontSize: 12,
    fontWeight: '600',
  },
  nameMd: {
    fontSize: 14,
  },
});
