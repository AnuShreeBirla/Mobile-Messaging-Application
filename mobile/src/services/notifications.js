import { AppState, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function setupNotificationChannel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('messages', {
      name: 'Messages',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
}

export async function requestNotificationPermissions() {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const result = await Notifications.requestPermissionsAsync();
  return Boolean(result.granted);
}

export async function scheduleMessageNotification({ chatId, senderName, text }) {
  if (AppState.currentState === 'active') return;
  const preview = text?.trim() || 'Sent a photo';
  await Notifications.scheduleNotificationAsync({
    content: {
      title: senderName || 'New message',
      body: preview.length > 100 ? `${preview.slice(0, 97)}...` : preview,
      data: { chatId, userName: senderName || 'Student' },
    },
    trigger: Platform.OS === 'android' ? { channelId: 'messages' } : null,
  });
}
