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
} from 'react-native';
import React, { useState } from 'react';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import DatePicker from 'react-native-date-picker';
import EditAddress from './EditAddress';


const { width, height } = Dimensions.get('window');

const SignUp = () => {
  const [date, setDate] = useState(new Date());
  const [open, setOpen] = useState(false);
  const [dobText, setDobText] = useState('');
  const [gender, setGender] = useState('');
  const [genderModalVisible, setGenderModalVisible] = useState(false);

  const today = new Date();

  const maximumDate = new Date(
    today.getFullYear() - 18,
    today.getMonth(),
    today.getDate(),
  );

  const handleConfirm = selectedDate => {
    setOpen(false);
    setDate(selectedDate);

    // Format the date for the input display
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
              />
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
                editable={false} // Prevents manual typing
                pointerEvents="none" // Ensures touch goes to TouchableOpacity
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
                pointerEvents="none"
              />
              <Image
                source={require('../assets/dropdown.png')} // add your arrow image
                style={styles.dropdownIcon}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.inputWrapper}
              onPress={() => setAddressModalVisible(true)}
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
                pointerEvents="none"
              />
            </TouchableOpacity>
          </View>
          {/* Location Button */}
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
          maximumDate={maximumDate} // Restricts selection to 2008 and earlier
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
            onPress={() => console.log('Signup pressed')}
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
      <Modal
        visible={genderModalVisible}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Select Gender</Text>

            {['Male', 'Female', 'Others'].map(item => (
              <TouchableOpacity
                key={item}
                style={styles.modalOption}
                onPress={() => {
                  setGender(item);
                  setGenderModalVisible(false);
                }}
              >
                <Text style={styles.modalOptionText}>{item}</Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              onPress={() => setGenderModalVisible(false)}
              style={styles.modalCancel}
            >
              <Text style={{ color: 'red' }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <Modal
        visible={addressModalVisible}
        animationType="slide"
      >
        <View style={styles.addressModalOverlay}>
          <View style={styles.addressModalContainer}>
            <EditAddress
              onSave={(data) => {
                // 🔴 ADDED — Save returned data
                setAddress(data.address);
                setLatitude(data.latitude);
                setLongitude(data.longitude);
                setHouseNumber(data.house_number);
                setLandmark(data.landmark);
                setPincode(data.pincode);
              }}
              onClose={() => setAddressModalVisible(false)} // 🔴 ADDED
            />
          </View>
        </View>
      </Modal>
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
});
