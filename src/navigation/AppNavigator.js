import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import {
  Alert,
  BackHandler,
  Linking,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AuthStack from './AuthStack';
import LoginStack from './LoginStack';
import { LOGIN_SUCCESS } from '../redux/actions/authActions';
import { getUpdateStatus } from '../components/VersionCheck';
import NoInternet from '../components/NoInternet';



const Appnavigator = () => {
  const dispatch = useDispatch();
  const isLoggedIn = useSelector(state => state.auth.isLoggedIn);
  const [updateModal, setUpdateModal] = useState({
    visible: false,
    forceUpdate: false,
    updateUrl: '',
    updateMessage: '',
  });

   useEffect(() => {
    const checkLogin = async () => {
      const value = await AsyncStorage.getItem('isLoggedIn');
      const token = await AsyncStorage.getItem('token');
      if (value === 'true' && token) {
        dispatch({ type: LOGIN_SUCCESS, payload: { token } });
      }
    };
    checkLogin();
  }, []);

  useEffect(() => {
    const checkAppUpdate = async () => {
      try {
        const result = await getUpdateStatus();

        if (result.shouldShowUpdate) {
          setUpdateModal({
            visible: true,
            forceUpdate: result.forceUpdate,
            updateUrl: result.updateUrl,
            updateMessage: result.updateMessage,
          });
        }
      } catch (error) {
        console.log('Update check error:', error?.response?.data || error.message);
      }
    };

    checkAppUpdate();
  }, []);

  useEffect(() => {
    if (!updateModal.visible || !updateModal.forceUpdate) {
      return undefined;
    }

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => true
    );

    return () => subscription.remove();
  }, [updateModal.visible, updateModal.forceUpdate]);

  const normalizeUpdateUrl = rawUrl => {
    if (!rawUrl) return '';

    const trimmed = rawUrl.trim();
    if (/^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }

    return `https://${trimmed}`;
  };

  const openUpdateUrl = async () => {
    try {
      if (!updateModal.updateUrl) {
        Alert.alert('Update Link Missing', 'Update URL is not available right now.');
        return;
      }

      const finalUrl = normalizeUpdateUrl(updateModal.updateUrl);
      const supported = await Linking.canOpenURL(finalUrl);

      if (supported) {
        await Linking.openURL(finalUrl);
        if (!updateModal.forceUpdate) {
          closeOptionalUpdate();
        }
      } else {
        Alert.alert('Invalid Update Link', 'Could not open update URL.');
      }
    } catch (error) {
      console.log('Open update URL error:', error.message);
      Alert.alert('Open Failed', 'Unable to open update link.');
    }
  };

  const closeOptionalUpdate = () => {
    setUpdateModal(prev => ({ ...prev, visible: false }));
  };

  return (
    <>
    <NoInternet />
      <NavigationContainer>
        {isLoggedIn ? <AuthStack /> : <LoginStack />}
        {/* <LoginStack /> */}
      </NavigationContainer>

      <Modal
        visible={updateModal.visible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!updateModal.forceUpdate) {
            closeOptionalUpdate();
          }
        }}
      >
        <View style={styles.overlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {updateModal.forceUpdate ? 'Force Update Required' : 'Update Available'}
            </Text>
            <Text style={styles.modalMessage}>{updateModal.updateMessage}</Text>

            <TouchableOpacity
              style={styles.updateBtn}
              onPress={openUpdateUrl}
              activeOpacity={0.85}
            >
              <Text style={styles.updateBtnText}>Update Now</Text>
            </TouchableOpacity>

            {!updateModal.forceUpdate && (
              <TouchableOpacity
                style={styles.laterBtn}
                onPress={closeOptionalUpdate}
                activeOpacity={0.85}
              >
                <Text style={styles.laterBtnText}>Later</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.48)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingVertical: 22,
    paddingHorizontal: 18,
  },
  modalTitle: {
    fontSize: 18,
    color: '#122433',
    fontWeight: '700',
    textAlign: 'center',
  },
  modalMessage: {
    marginTop: 10,
    fontSize: 14,
    color: '#4f5b66',
    lineHeight: 20,
    textAlign: 'center',
  },
  updateBtn: {
    marginTop: 18,
    backgroundColor: '#276D94',
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  updateBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  laterBtn: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#d0d8df',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  laterBtnText: {
    color: '#4f5b66',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default Appnavigator;
