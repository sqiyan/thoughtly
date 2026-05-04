import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Text,
  TouchableWithoutFeedback,
  StyleSheet,
  View,
} from 'react-native';
import { Thought } from '../types';
import { COLORS, LABEL_EMOJIS } from '../constants/colors';
import { BubblePosition } from '../hooks/useBubbleLayout';

interface Props {
  thought: Thought;
  position: BubblePosition;
  onPress: () => void;
}

export function Bubble({ thought, position, onPress }: Props) {
  const scaleMount = useRef(new Animated.Value(0)).current;
  const scalePress = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(scaleMount, {
      toValue: 1,
      tension: 80,
      friction: 7,
      useNativeDriver: true,
    }).start();
  }, [scaleMount]);

  const handlePressIn = () => {
    Animated.spring(scalePress, {
      toValue: 0.88,
      tension: 300,
      friction: 10,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scalePress, {
      toValue: 1,
      tension: 200,
      friction: 8,
      useNativeDriver: true,
    }).start();
  };

  const bg = COLORS.labels[thought.label];
  const border = COLORS.labelBorders[thought.label];
  const size = position.radius * 2;

  // Truncate text to fit the bubble
  const maxChars = position.radius < 50 ? 12 : position.radius < 62 ? 22 : 35;
  const displayText = thought.text.length > maxChars
    ? thought.text.slice(0, maxChars - 1) + '…'
    : thought.text;

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          left: position.x - position.radius,
          top: position.y - position.radius,
          width: size,
          height: size,
          transform: [{ scale: Animated.multiply(scaleMount, scalePress) }],
        },
      ]}
    >
      <TouchableWithoutFeedback
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <View
          style={[
            styles.bubble,
            {
              width: size,
              height: size,
              borderRadius: position.radius,
              backgroundColor: bg,
              borderColor: border,
            },
          ]}
        >
          <Text style={styles.emoji}>{LABEL_EMOJIS[thought.label]}</Text>
          <Text style={styles.text} numberOfLines={3}>{displayText}</Text>
        </View>
      </TouchableWithoutFeedback>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
  },
  bubble: {
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  emoji: {
    fontSize: 14,
    marginBottom: 2,
  },
  text: {
    fontSize: 11,
    fontWeight: '500',
    color: '#2D2D2D',
    textAlign: 'center',
    lineHeight: 14,
  },
});
