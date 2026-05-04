import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Switch,
  Platform,
  Modal,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useSettingsStore } from '../../src/store/settingsStore';
import { COLORS } from '../../src/constants/colors';
import {
  requestNotificationPermissions,
  scheduleDailyReviewReminder,
  cancelNotification,
} from '../../src/notifications/scheduler';

export default function SettingsScreen() {
  const {
    reviewHour,
    reviewMinute,
    notificationsEnabled,
    notificationIdentifier,
    setReviewTime,
    setNotificationsEnabled,
    setNotificationIdentifier,
  } = useSettingsStore();

  const [showTimePicker, setShowTimePicker] = useState(false);
  const [tempDate, setTempDate] = useState(() => {
    const d = new Date();
    d.setHours(reviewHour, reviewMinute, 0, 0);
    return d;
  });

  const formatReviewTime = () => {
    const h = reviewHour % 12 || 12;
    const m = String(reviewMinute).padStart(2, '0');
    const ampm = reviewHour >= 12 ? 'PM' : 'AM';
    return `${h}:${m} ${ampm}`;
  };

  const handleToggleNotifications = async (value: boolean) => {
    if (value) {
      const granted = await requestNotificationPermissions();
      if (!granted) return;
      const id = await scheduleDailyReviewReminder(reviewHour, reviewMinute);
      await setNotificationsEnabled(true);
      await setNotificationIdentifier(id);
    } else {
      if (notificationIdentifier) {
        await cancelNotification(notificationIdentifier);
      }
      await setNotificationsEnabled(false);
      await setNotificationIdentifier(null);
    }
  };

  const handleTimeConfirm = async () => {
    const h = tempDate.getHours();
    const m = tempDate.getMinutes();
    await setReviewTime(h, m);
    setShowTimePicker(false);

    // Reschedule notification if enabled
    if (notificationsEnabled) {
      if (notificationIdentifier) await cancelNotification(notificationIdentifier);
      const id = await scheduleDailyReviewReminder(h, m);
      await setNotificationIdentifier(id);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.pageTitle}>Settings ⚙️</Text>

        {/* Review time */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Daily Review</Text>

          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Text style={styles.rowLabel}>Review time</Text>
              <Text style={styles.rowSub}>When to review your thoughts each day</Text>
            </View>
            <TouchableOpacity
              style={styles.timeChip}
              onPress={() => setShowTimePicker(true)}
            >
              <Text style={styles.timeChipText}>{formatReviewTime()}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Text style={styles.rowLabel}>Notifications</Text>
              <Text style={styles.rowSub}>Get reminded at your review time</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={handleToggleNotifications}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          {!notificationsEnabled && (
            <View style={styles.notifHint}>
              <Text style={styles.notifHintText}>
                💡 Enable notifications so you don't forget to review your thoughts!
              </Text>
            </View>
          )}
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>About</Text>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Thoughtly</Text>
            <Text style={styles.rowSub}>v1.0.0</Text>
          </View>
          <Text style={styles.about}>
            Capture your fleeting thoughts throughout the day, then review and act on them each evening.
            Stay mindful, stay organised. ✨
          </Text>
        </View>
      </ScrollView>

      {/* Time picker modal */}
      {showTimePicker && (
        <Modal transparent animationType="fade">
          <View style={styles.pickerOverlay}>
            <View style={styles.pickerCard}>
              <Text style={styles.pickerTitle}>Set review time 🕘</Text>
              <DateTimePicker
                value={tempDate}
                mode="time"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(_, date) => date && setTempDate(date)}
                style={styles.datePicker}
              />
              <View style={styles.pickerActions}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setShowTimePicker(false)}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.confirmBtn}
                  onPress={handleTimeConfirm}
                >
                  <Text style={styles.confirmText}>Save</Text>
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
  content: {
    padding: 20,
    gap: 24,
    paddingBottom: 40,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
  },
  section: {
    gap: 4,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textLight,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 8,
  },
  rowLeft: {
    flex: 1,
    gap: 3,
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  rowSub: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  timeChip: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  timeChipText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  notifHint: {
    backgroundColor: '#EEF2FF',
    borderRadius: 12,
    padding: 12,
    marginTop: 4,
  },
  notifHintText: {
    fontSize: 13,
    color: '#4338CA',
    lineHeight: 18,
  },
  about: {
    fontSize: 14,
    color: COLORS.textLight,
    lineHeight: 22,
    marginTop: 8,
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
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  cancelText: {
    color: COLORS.textLight,
    fontWeight: '600',
  },
  confirmBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: COLORS.primary,
  },
  confirmText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
