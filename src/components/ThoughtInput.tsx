import React, { useCallback, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Keyboard,
} from 'react-native';
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import type { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';
import { ThoughtLabel } from '../types';
import { COLORS, LABEL_EMOJIS, LABEL_NAMES } from '../constants/colors';

const LABELS: ThoughtLabel[] = ['idea', 'task', 'reminder', 'question'];
const SNAP_POINTS = ['50%'];

interface Props {
  bottomSheetRef: React.RefObject<BottomSheet | null>;
  onSubmit: (text: string, label: ThoughtLabel) => void;
}

export function ThoughtInput({ bottomSheetRef, onSubmit }: Props) {
  const [text, setText] = useState('');
  const [label, setLabel] = useState<ThoughtLabel>('idea');
  const inputRef = useRef<TextInput>(null);

  const handleSubmit = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    Keyboard.dismiss();
    onSubmit(trimmed, label);
    setText('');
    setLabel('idea');
    bottomSheetRef.current?.close();
  };

  const renderBackdrop = useCallback(
    (props: BottomSheetDefaultBackdropProps) => (
      <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={0} />
    ),
    []
  );

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={-1}
      snapPoints={SNAP_POINTS}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      backgroundStyle={styles.sheetBg}
      handleIndicatorStyle={styles.handle}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
    >
      <BottomSheetView style={styles.content}>
        <View style={styles.inner}>
          <Text style={styles.title}>What's on your mind? 💭</Text>

          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder="Type your thought..."
            placeholderTextColor={COLORS.textLight}
            value={text}
            onChangeText={setText}
            multiline
            blurOnSubmit
            maxLength={300}
            autoFocus={false}
            returnKeyType="done"
            onSubmitEditing={() => inputRef.current?.blur()}
          />

          <Text style={styles.labelTitle}>Label it</Text>
          <View style={styles.labelRow}>
            {LABELS.map(l => (
              <TouchableOpacity
                key={l}
                style={[
                  styles.labelPill,
                  { backgroundColor: COLORS.labels[l], borderColor: COLORS.labelBorders[l] },
                  label === l && styles.labelPillSelected,
                ]}
                onPress={() => setLabel(l)}
              >
                <Text style={styles.labelPillEmoji}>{LABEL_EMOJIS[l]}</Text>
                <Text style={[styles.labelPillText, { color: COLORS.labelDark[l] }]}>
                  {LABEL_NAMES[l]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.submitBtn, !text.trim() && styles.submitBtnDisabled]}
            onPress={handleSubmit}
            disabled={!text.trim()}
          >
            <Text style={styles.submitText}>Release thought ✨</Text>
          </TouchableOpacity>
        </View>
      </BottomSheetView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetBg: {
    backgroundColor: '#FFFCF8',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  handle: {
    backgroundColor: COLORS.border,
    width: 40,
  },
  content: {
    flex: 1,
  },
  inner: {
    paddingHorizontal: 24,
    paddingTop: 8,
    gap: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 14,
    fontSize: 16,
    color: COLORS.text,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  labelTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textLight,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  labelRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  labelPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    gap: 6,
    opacity: 0.6,
  },
  labelPillSelected: {
    opacity: 1,
  },
  labelPillEmoji: {
    fontSize: 14,
  },
  labelPillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  submitBtnDisabled: {
    opacity: 0.4,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
