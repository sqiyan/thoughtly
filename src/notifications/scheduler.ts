import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermissions(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleDailyReviewReminder(
  hour: number,
  minute: number
): Promise<string | null> {
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: "Time for your daily review 🌙",
        body: "Your thoughts are waiting — take a moment to clear your mind.",
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
    return id;
  } catch {
    return null;
  }
}

export async function cancelNotification(identifier: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(identifier);
}

export async function rescheduleOnLaunch(
  hour: number,
  minute: number,
  savedIdentifier: string | null
): Promise<string | null> {
  // Check if the saved notification still exists
  if (savedIdentifier) {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    const stillExists = scheduled.some(n => n.identifier === savedIdentifier);
    if (stillExists) return savedIdentifier;
  }
  // Re-schedule (handles device reboot clearing scheduled notifications)
  return scheduleDailyReviewReminder(hour, minute);
}
