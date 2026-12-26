import { PermissionsAndroid, Platform } from 'react-native';

const getGalleryPermission = () => {
  if (Platform.Version >= 33) {
    return PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES;
  }
  return PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;
};

export const requestGalleryPermission = async () => {
  try {
    if (Platform.OS === 'android') {
      const permission = getGalleryPermission();
      const granted = await PermissionsAndroid.request(permission);
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true;
  } catch (error) {
    console.log('Permission Error:', error);
    return false;
  }
};

export const requestGalleryPermissionStatus = async () => {
  try {
    if (Platform.OS !== 'android') {
      return 'granted';
    }

    const permission = getGalleryPermission();
    const hasPermission = await PermissionsAndroid.check(permission);

    if (hasPermission) {
      return 'granted';
    }

    const result = await PermissionsAndroid.request(permission);

    if (result === PermissionsAndroid.RESULTS.GRANTED) {
      return 'granted';
    }

    if (result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
      return 'blocked';
    }

    return 'denied';
  } catch (error) {
    console.log('Permission Status Error:', error);
    return 'denied';
  }
};