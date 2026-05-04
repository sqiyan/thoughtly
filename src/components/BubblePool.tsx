import React, { useState } from 'react';
import { View, Text, StyleSheet, LayoutChangeEvent } from 'react-native';
import { Thought } from '../types';
import { useBubbleLayout } from '../hooks/useBubbleLayout';
import { Bubble } from './Bubble';
import { COLORS } from '../constants/colors';

interface Props {
  thoughts: Thought[];
  onBubblePress: (thought: Thought) => void;
}

export function BubblePool({ thoughts, onBubblePress }: Props) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const positions = useBubbleLayout(thoughts, size.width, size.height);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize({ width, height });
  };

  return (
    <View style={styles.container} onLayout={onLayout}>
      {thoughts.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🌤️</Text>
          <Text style={styles.emptyTitle}>Your mind is clear!</Text>
          <Text style={styles.emptySubtitle}>Tap + to capture your first thought of the day</Text>
        </View>
      ) : (
        positions.map(pos => {
          const thought = thoughts.find(t => t.id === pos.id);
          if (!thought) return null;
          return (
            <Bubble
              key={thought.id}
              thought={thought}
              position={pos}
              onPress={() => onBubblePress(thought)}
            />
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 40,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
    lineHeight: 20,
  },
});
