import {
  View,
  Text,
  ImageBackground,
  StyleSheet,
  Dimensions,
  Image,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  Platform, 
  PermissionsAndroid,
  Linking,
} from 'react-native';
import React, { useState } from 'react';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import DatePicker from 'react-native-date-picker';
import EditAddress from './EditAddress';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';
import BASE_URL from '../constant/Url';
import AppToast from '../components/AppTost';


const { width, height } = Dimensions.get('window');

const SignUp = () => {
  const navigation = useNavigation();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [date, setDate] = useState(new Date());
  const [open, setOpen] = useState(false);
  const [dobText, setDobText] = useState('');
  const [gender, setGender] = useState('');
  const [genderModalVisible, setGenderModalVisible] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastType, setToastType] = useState('success');
  const [toastTitle, setToastTitle] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (type, title, message) => {
    setToastType(type);
    setToastTitle(title);
    setToastMessage(message);
    setToastVisible(true);
  };

  const today = new Date();

  const maximumDate = new Date(
    today.getFullYear() - 18,
    today.getMonth(),
    today.getDate(),
  );

  const handleConfirm = selectedDate => {
    setOpen(false);
    setDate(selectedDate);
    const formattedDate = selectedDate.toLocaleDateString();
    setDobText(formattedDate);
  };

  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [houseNumber, setHouseNumber] = useState('');
  const [landmark, setLandmark] = useState('');
  const [pincode, setPincode] = useState('');

  const getGenderValue = () => {
    if (gender === 'Male') return 1;
    if (gender === 'Female') return 2;
    if (gender === 'Others') return 3;
    return null;
  };

  // ✅ SIGNUP API INTEGRATION
  const handleSignUp = async () => {
    if (!name || !phone || !email || !dobText || !gender || !address) {
      showToast('warning', 'Missing Fields', 'Please fill all required fields');
      return;
    }


    if (phone.length !== 10) {
      showToast('warning', 'Invalid Phone', 'Phone number must be exactly 10 digits');
      return;
    }

    try {
      const formattedDOB = date.toISOString().split('T')[0];
      const response = await axios.post(
        `${BASE_URL}user/signup`,
        {
          name: name,
          phone: phone,
          email: email,
          date_of_birth: formattedDOB,   // ✅ FIXED
          gender: getGenderValue(),
          full_address: address,
          latitude: latitude,
          longitude: longitude,
          address_type: "home",          // ✅ FIXED
          landmark: landmark,
          pincode: pincode,
        }
      );

      console.log('Signup Response:', response.data);

      if (response.status === 200) {
        showToast(
          'success',
          'Account Created',
          response.data.message || 'Account created successfully'
        );

        setTimeout(() => {
          navigation.replace('Login');
        }, 2500);
      }
      else {
        showToast('error', 'Error', response.data.message || 'Failed to create account');
      }
    } catch (error) {
      console.log('Signup Error:', error.response?.data || error.message);

      showToast(
        'error',
        'Signup Failed',
        error.response?.data?.message || 'Something went wrong'
      );
    }
  };


  const requestLocationPermission = async () => {
    if (Platform.OS !== 'android') return true;

    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    );

    if (granted === PermissionsAndroid.RESULTS.GRANTED) {
      return true;
    }
    else if (granted === PermissionsAndroid.RESULTS.DENIED) {
      Alert.alert(
        'Permission Required',
        'Location permission is needed to add address.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Try Again', onPress: requestLocationPermission },
        ]
      );
      return false;
    }
    else if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
      Alert.alert(
        'Permission Blocked',
        'Please enable location from settings.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Open Settings',
            onPress: () => Linking.openSettings(),
          },
        ]
      );
      return false;
    }
  };

  return (
    <>
      <KeyboardAwareScrollView
        style={{ flex: 1, backgroundColor: '#ffffff' }}
        contentContainerStyle={styles.container}
        enableOnAndroid={false}
        keyboardShouldPersistTaps="never"
        enableResetScrollToCoords={false}
        enableAutomaticScroll={true}
        extraHeight={0}
        extraScrollHeight={0}
        overScrollMode="never"
      >
        <ImageBackground
          source={require('../assets/login top.png')}
          style={styles.topWave}
          resizeMode="stretch"
        />
        <View style={styles.content}>
          <Text style={styles.title}>Create account</Text>
          <View style={{ marginTop: 60 }}>
            <View style={styles.inputWrapper}>
              <Image
                source={require('../assets/user.png')}
                style={styles.fieldIcon}
              />
              <TextInput
                placeholder="Name"
                style={styles.input}
                placeholderTextColor="#C7C7CD"
                onChangeText={setName}
              />
            </View>

            <View style={styles.inputWrapper}>
              <Image
                source={require('../assets/mobile.png')}
                style={styles.fieldIcon}
              />
              <TextInput
                placeholder="Phone number"
                style={styles.input}
                keyboardType="phone-pad"
                placeholderTextColor="#C7C7CD"
                value={phone}
                maxLength={10}                     // ✅ limits to 10 digits
                onChangeText={(text) => {
                  const cleaned = text.replace(/[^0-9]/g, '');  // ✅ allow only numbers
                  setPhone(cleaned);
                }} />
            </View>

            <View style={styles.inputWrapper}>
              <Image
                source={require('../assets/email.png')}
                style={styles.fieldIcon}
              />
              <TextInput
                placeholder="E-mail"
                style={styles.input}
                keyboardType="email-address"
                placeholderTextColor="#C7C7CD"
                onChangeText={setEmail}
              />
            </View>

            <TouchableOpacity
              style={styles.inputWrapper}
              onPress={() => setOpen(true)}
              activeOpacity={0.8}
            >
              <Image
                source={require('../assets/time.png')}
                style={styles.fieldIcon}
              />
              <TextInput
                placeholder="DOB"
                style={styles.input}
                placeholderTextColor="#C7C7CD"
                value={dobText}
                editable={false}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.inputWrapper}
              onPress={() => setGenderModalVisible(true)}
              activeOpacity={0.8}
            >
              <Image
                source={require('../assets/gender.png')}
                style={styles.fieldIcon}
              />
              <TextInput
                placeholder="Gender"
                style={styles.input}
                placeholderTextColor="#C7C7CD"
                value={gender}
                editable={false}
              />
              <Image
                source={require('../assets/dropdown.png')}
                style={styles.dropdownIcon}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.inputWrapper}
              onPress={async () => {
                const hasPermission = await requestLocationPermission();

                if (hasPermission) {
                  setAddressModalVisible(true); // ✅ open only if allowed
                }
              }}
              activeOpacity={0.8}
            >
              <Image
                source={require('../assets/home2.png')}
                style={styles.fieldIcon}
              />
              <TextInput
                placeholder="Address"
                style={styles.input}
                placeholderTextColor="#C7C7CD"
                value={address}
                editable={false}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.locationButton}>
            <Image
              source={require('../assets/target.png')}
              style={styles.locationIcon}
            />
            <Text style={styles.locationText}>Use current location</Text>
          </TouchableOpacity>
        </View>

        <DatePicker
          modal
          mode="date"
          open={open}
          date={date}
          maximumDate={maximumDate}
          onConfirm={handleConfirm}
          onCancel={() => setOpen(false)}
          title="Select Date of Birth"
          confirmText="Confirm"
          cancelText="Cancel"
        />

        <View style={styles.bottomRow}>
          <Image
            source={require('../assets/login buttom.png')}
            style={styles.bottomWave}
            resizeMode="stretch"
          />

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleSignUp}
            style={styles.signupBtnWrapper}
          >
            <Text style={styles.signupText}>Sign up</Text>
            <Image
              source={require('../assets/signup button.png')}
              style={styles.signupImage}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </KeyboardAwareScrollView>

      {/* Gender Modal */}
      <Modal visible={genderModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Select Gender</Text>

            {['Male', 'Female', 'Others'].map((item, index) => (
              <TouchableOpacity
                key={item}
                style={styles.modalOption}
                onPress={() => {
                  setGender(item);
                  setGenderModalVisible(false);
                }}
              >
                <Text style={styles.modalOptionText}>{item}</Text>
                {index !== 2 && <View style={styles.modalDivider} />}
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              onPress={() => setGenderModalVisible(false)}
              style={styles.modalCancel}
            >
              <Text style={{ color: 'red', marginTop: 15 }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Address Modal */}
      <Modal visible={addressModalVisible} animationType="slide">
        <View style={styles.addressModalOverlay}>
          <View style={styles.addressModalContainer}>
            <EditAddress
              hideTypeSelection={true}
              onSave={(data) => {
                setAddress(data.full_address);
                setLatitude(data.latitude);
                setLongitude(data.longitude);
                setHouseNumber(data.house_number);
                setLandmark(data.landmark);
                setPincode(data.pincode);
              }}
              onClose={() => setAddressModalVisible(false)}
            />
          </View>
        </View>
      </Modal>
      <AppToast
        visible={toastVisible}
        type={toastType}
        title={toastTitle}
        message={toastMessage}
        onHide={() => setToastVisible(false)}
      />
    </>
  );
};

export default SignUp;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#ffffff',
  },
  topWave: {
    width: '95%',
    height: height * 0.12,
  },
  content: {
    paddingHorizontal: 25,
    alignItems: 'center',
    marginTop: 40,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: '#000',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    width: '100%',
    height: 55,
    borderRadius: 30,
    marginBottom: 20,
    paddingHorizontal: 20,
    // Soft Shadow
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  fieldIcon: {
    width: 18,
    height: 18,
    marginRight: 15,
    tintColor: '#A0A0A0', // Helps match the greyish tone in your screenshot
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#000',
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 30,
  },
  locationIcon: {
    width: 20,
    height: 20,
    marginRight: 10,
  },
  locationText: {
    color: '#5B8DA5', // Matching the blue tone in your screenshot
    fontSize: 16,
    fontWeight: '500',
  },

  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',   // ✅ vertical alignment with wave
    marginTop: 20,
  },
  bottomWave: {
    width: width * 0.3,
    height: height * 0.35,
  },
  signupBtnWrapper: {
    flexDirection: 'row',   // ✅ text + image inline
    alignItems: 'center',      // space from wave
  },
  signupImage: {
    width: 140,
    height: 50,
  },
  signupText: {
    fontSize: 17,
    fontWeight: '500',
    color: '#000',
    marginStart: 50,
  },
  signupBtnWrapper: {
    flexDirection: 'row',   // ✅ text + image inline
    alignItems: 'center',       // space from wave
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    textAlign: 'center',
  },
  modalOption: {
    paddingVertical: 2,
  },
  modalOptionText: {
    fontSize: 16,
    textAlign: 'center',
  },
  modalCancel: {
    alignItems: 'center',
  },
  dropdownIcon: {
    width: 16,
    height: 16,
    tintColor: '#A0A0A0',
  },
  addressModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  addressModalContainer: {
    height: '102%',   // 🔥 control modal height here (try 85% if needed)
    backgroundColor: '#fff',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    overflow: 'hidden',
  },
  modalDivider: {
    height: 1,
    backgroundColor: '#E5E5E5',
    marginVertical: 10,
  },
});
