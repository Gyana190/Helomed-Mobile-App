import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Modal,
  ScrollView,
} from 'react-native';
import { useDispatch } from 'react-redux';
import { logout } from '../redux/actions/authActions';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import BASE_URL from '../constant/Url';

const Profile = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = await AsyncStorage.getItem('token');

      const response = await fetch(`${BASE_URL}user/profile`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (result.success) {
        setProfile(result.data); // ✅ CORRECT DATA
      }
    } catch (error) {
      console.log('Profile fetch error:', error);
    }
  };

  const handleLogout = async () => {
    console.log("byyyyyyyyyyyyyyyyyyyyyyyyy");

    try {
      await AsyncStorage.multiRemove(['isLoggedIn', 'token']);
      dispatch(logout());
      setShowLogoutModal(false);
    } catch (error) {
      console.log('Logout error:', error);
    }
  };


  const openAboutUs = () => {
    navigation.navigate('AboutUs');
  };

  const MenuItem = ({ iconSource, label, onPress }) => (
    <TouchableOpacity
      style={styles.menuItem}
      activeOpacity={0.7}
      onPress={onPress}
    >
      <View style={styles.menuLeft}>
        <Image source={iconSource} style={styles.menuIcon} />
        <Text style={styles.menuLabel}>{label}</Text>
      </View>

      <Image
        source={require('../assets/sidearrow.png')}
        style={styles.chevron}
      />
    </TouchableOpacity>
  );

  return (
    <>
      <ScrollView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.avatarOuter}>
              <View style={styles.avatarInner}>
                <Image
                  source={require('../assets/profilep.png')}
                  style={styles.avatar}
                />
              </View>
            </View>

            <View style={styles.userInfo}>
              <Text style={styles.userName}>{profile?.name || 'User Name'}</Text>
              <Text style={styles.userPhone}>{profile?.phone ? `+91 ${profile.phone}` : '+91 --------'}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.editCircle}
            onPress={() => navigation.navigate('EditProfile')}
          >
            <Image
              source={require('../assets/edit.png')}
              style={styles.editIcon}
            />
          </TouchableOpacity>
        </View>

        {/* Menu List */}
        <View style={styles.menuList}>
          <MenuItem
            iconSource={require('../assets/location.png')}
            label="Manage Address"
            onPress={() => navigation.navigate('manage_adress')}
          />
          <MenuItem
            iconSource={require('../assets/notification5.png')}
            label="Notifications"
            onPress={() => navigation.navigate('Notification')}
          />
          <MenuItem
            iconSource={require('../assets/myprecription.png')}
            label="My Prescriptions"
            onPress={() => navigation.navigate('MyPrescription')}
          /> 
          <MenuItem
            iconSource={require('../assets/rating.png')}
            label="My Ratings"
            onPress={() => navigation.navigate('Myratings')}
          />
          <MenuItem
            iconSource={require('../assets/help.png')}
            label="Help"
            onPress={() => navigation.navigate('Help')}
          />
          <MenuItem
            iconSource={require('../assets/history.png')}
            label="Transaction History"
            onPress={()=> navigation.navigate('TransactionHistory')}
          />
          <MenuItem
            iconSource={require('../assets/heloprofilelogo.png')}
            label="About us"
            onPress={openAboutUs}
          />
        </View>

        {/* Logout */}
        <MenuItem
          iconSource={require('../assets/logout.png')}
          label="Logout"
          onPress={() => setShowLogoutModal(true)}
        />
      </ScrollView>

      {/* Logout Modal */}
      <Modal
        visible={showLogoutModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLogoutModal(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Logout</Text>
            <Text style={styles.cardMessage}>
              Are you sure you want to logout?
            </Text>

            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowLogoutModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.logoutButton}
                onPress={handleLogout}
              >
                <Text style={styles.logoutButtonText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default Profile;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    backgroundColor: '#E1EBF2',
    paddingHorizontal: 20,
    paddingVertical: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 35,
    height: 35,
    borderRadius: 32.5,
  },
  userInfo: {
    marginLeft: 15,
  },
  userName: {
    fontSize: 20,
    fontWeight: '500',
    color: '#333',
  },
  userPhone: {
    fontSize: 14,
    color: '#555',
    marginTop: 4,
  },
  editCircle: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    borderWidth: 1,
    borderColor: '#005A8D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editIcon: {
    width: 20,
    height: 20,
    tintColor: '#005A8D',
  },
  menuList: {
    marginTop: 10,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 25,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    width: 28,
    height: 28,
  },
  menuLabel: {
    fontSize: 17,
    color: '#333',
    marginLeft: 18,
  },
  chevron: {
    width: 15,
    height: 15,
    tintColor: '#005A8D',
  },
  avatarOuter: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#DDEAF2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInner: {
    width: 65,
    height: 65,
    borderRadius: 35,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    elevation: 6,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#000',
    marginBottom: 12,
  },
  cardMessage: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  buttonContainer: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F0F0F0',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
  logoutButton: {
    flex: 1,
    backgroundColor: '#F44336',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
