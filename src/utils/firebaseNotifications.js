import { PermissionsAndroid, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AuthorizationStatus,
  getInitialNotification,
  getMessaging,
  getToken,
  onMessage,
  onNotificationOpenedApp,
  onTokenRefresh,
  registerDeviceForRemoteMessages,
  requestPermission,
} from '@react-native-firebase/messaging';

let notifee = null;
let AndroidImportance = { HIGH: 4 };
let isNotifeeAvailable = false;

try {
  const notifeePackage = require('@notifee/react-native');
  notifee = notifeePackage?.default || notifeePackage;
  AndroidImportance = notifeePackage?.AndroidImportance || AndroidImportance;
  isNotifeeAvailable = !!notifee;
} catch (error) {
  isNotifeeAvailable = false;
  console.log('Notifee unavailable. Foreground banner notifications are disabled.');
}

export const FCM_TOKEN_STORAGE_KEY = 'fcm_token';
const ANDROID_DEFAULT_CHANNEL_ID = 'default';
const messagingInstance = getMessaging();

const isAuthorized = authStatus => {
  return (
    authStatus === AuthorizationStatus.AUTHORIZED ||
    authStatus === AuthorizationStatus.PROVISIONAL
  );
};

const ensureAndroidNotificationChannel = async () => {
  if (Platform.OS !== 'android' || !isNotifeeAvailable) {
    return;
  }

  try {
    await notifee.createChannel({
      id: ANDROID_DEFAULT_CHANNEL_ID,
      name: 'Default Notifications',
      importance: AndroidImportance.HIGH,
    });
  } catch (error) {
    console.log('Notification channel error:', error?.message || error);
  }
};

const getForegroundMessageContent = remoteMessage => {
  const title =
    remoteMessage?.notification?.title ||
    remoteMessage?.data?.title ||
    'New Notification';
  const body =
    remoteMessage?.notification?.body ||
    remoteMessage?.data?.body ||
    'You have received a new update.';

  return { title, body };
};

const displayForegroundNotification = async remoteMessage => {
  const { title, body } = getForegroundMessageContent(remoteMessage);

  // Keep foreground notification handling in-app (toast/UI),
  // not device-level popups.
  return {
    title,
    body,
    data: remoteMessage?.data,
  };
};

export const requestNotificationPermission = async () => {
  try {
    if (isNotifeeAvailable) {
      await notifee.requestPermission();
    }

    if (Platform.OS === 'android' && Platform.Version >= 33) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
      );

      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        return false;
      }
    }

    await registerDeviceForRemoteMessages(messagingInstance);
    const authStatus = await requestPermission(messagingInstance);

    return isAuthorized(authStatus);
  } catch (error) {
    console.log('Notification permission error:', error?.message || error);
    return false;
  }
};

export const getAndStoreFcmToken = async () => {
  try {
    const token = await getToken(messagingInstance);

    if (token) {
      await AsyncStorage.setItem(FCM_TOKEN_STORAGE_KEY, token);
    }

    return token || null;
  } catch (error) {
    console.log('FCM token error:', error?.message || error);
    return null;
  }
};

export const initializeFirebaseNotifications = async ({
  onForegroundMessage,
  onNotificationOpened,
  onToken,
} = {}) => {
  const hasPermission = await requestNotificationPermission();

  if (!hasPermission) {
    return () => {};
  }

  await ensureAndroidNotificationChannel();
  const initialToken = await getAndStoreFcmToken();

  if (initialToken && onToken) {
    onToken(initialToken);
  }

  const unsubscribeOnMessage = onMessage(messagingInstance, async remoteMessage => {
    const messageContent = await displayForegroundNotification(remoteMessage);

    if (onForegroundMessage) {
      onForegroundMessage(remoteMessage, messageContent);
    }
  });

  const unsubscribeOnOpen = onNotificationOpenedApp(messagingInstance, remoteMessage => {
    if (onNotificationOpened) {
      onNotificationOpened(remoteMessage);
    }
  });

  getInitialNotification(messagingInstance)
    .then(remoteMessage => {
      if (remoteMessage && onNotificationOpened) {
        onNotificationOpened(remoteMessage);
      }
    })
    .catch(error => {
      console.log('Initial notification error:', error?.message || error);
    });

  const unsubscribeOnTokenRefresh = onTokenRefresh(messagingInstance, async token => {
    await AsyncStorage.setItem(FCM_TOKEN_STORAGE_KEY, token);

    if (onToken) {
      onToken(token);
    }
  });

  return () => {
    unsubscribeOnMessage();
    unsubscribeOnOpen();
    unsubscribeOnTokenRefresh();
  };
};
