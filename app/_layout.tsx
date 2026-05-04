import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet } from 'react-native';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useThoughtStore } from '../src/store/thoughtStore';
import { useSettingsStore } from '../src/store/settingsStore';
import { rescheduleOnLaunch } from '../src/notifications/scheduler';

export default function RootLayout() {
  const initThoughts = useThoughtStore(s => s.initialize);
  const initSettings = useSettingsStore(s => s.initialize);
  const settings = useSettingsStore(s => s);
  const setNotificationIdentifier = useSettingsStore(s => s.setNotificationIdentifier);

  // Initialize data on first mount
  useEffect(() => {
    async function init() {
      await initSettings();
      await initThoughts();
    }
    init();
  }, []);

  // Re-schedule notification on launch (handles device reboot)
  useEffect(() => {
    if (!settings.notificationsEnabled) return;
    rescheduleOnLaunch(
      settings.reviewHour,
      settings.reviewMinute,
      settings.notificationIdentifier
    ).then(id => {
      if (id && id !== settings.notificationIdentifier) {
        setNotificationIdentifier(id);
      }
    });
  }, [settings.notificationsEnabled]);

  // Navigate to review when user taps the notification
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener(() => {
      router.push('/review');
    });
    return () => sub.remove();
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="review"
          options={{
            presentation: 'modal',
            headerShown: false,
          }}
        />
      </Stack>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
