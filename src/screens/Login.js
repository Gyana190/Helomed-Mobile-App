import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Image,
  TextInput,
  TouchableOpacity,
  Alert,
  Dimensions,
  StatusBar,
} from 'react-native';
import React, { useState, useRef } from 'react';
import axios from 'axios';
import BASE_URL from '../constant/Url';
import Ai_loader from '../components/Ai_loader';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import AppToast from '../components/AppTost';

const { width, height } = Dimensions.get('window');

const Login = ({ navigation }) => {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const otpSentRef = useRef(false);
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

  // const sendOtp = async (numeric) => {
  //   setLoading(true);

  //   try {
  //     const response = await axios.post(
  //       `${BASE_URL}user/send-otp`,
  //       { phone: numeric },
  //       { headers: { 'Content-Type': 'application/json' } },
  //     );

  //     console.log('FULL RESPONSE:', response.data);

  //     if (response?.data?.success === true) {
  //       // Show toast first
  //       showToast('success', 'OTP Sent', 'OTP has been sent successfully!');

  //       // Navigate after toast disappears
  //       const navigateAfterToast = () => {
  //         setToastVisible(false); // hide the toast
  //         navigation.navigate('Loginverification', { phone: numeric });
  //       };

  //       // Override onHide temporarily
  //       setTimeout(navigateAfterToast, 1500); // match AppToast hide duration

  //     } else {
  //       showToast('error', 'Invalid Number', 'Enter a valid phone number');
  //     }
  //   } catch (error) {
  //     showToast('error', 'Invalid Number', 'Enter a valid phone number');
  //   } finally {
  //     setLoading(false);
  //   }
  // };

const sendOtp = async (numeric) => {
  setLoading(true);

  try {
    const response = await axios.post(
      `${BASE_URL}user/send-otp`,
      { phone: numeric },
      { headers: { 'Content-Type': 'application/json' } },
    );

    console.log('FULL RESPONSE:', response.data);

    if (response?.data?.success === true) {

      showToast('success', 'OTP Sent', 'OTP has been sent successfully!');

      setTimeout(() => {
        setToastVisible(false);
        navigation.navigate('Loginverification', { phone: numeric });
      }, 1500);

    } 
    
    // ❗ USER NOT REGISTERED
    else if (response?.data?.message === "User not found") {

      showToast(
        'error',
        'Account Not Found',
        'Please signup first'
      );

    } 
    
    else {
      showToast(
        'error',
        'Invalid Number',
        'Enter a valid phone number'
      );
    }

  } catch (error) {
    console.log(error);

    showToast(
      'error',
      'Login Failed',
      'Please signup first'
    );

  } finally {
    setLoading(false);
  }
};

  const handlePhoneChange = text => {
    const numeric = text.replace(/[^0-9]/g, '');
    setPhone(numeric);

    if (numeric.length === 10 && !loading) {
      sendOtp(numeric);
    }
  };

  return (
    <>
      <Ai_loader loading={loading} />

      <KeyboardAwareScrollView
        contentContainerStyle={styles.container}
        enableOnAndroid
        keyboardShouldPersistTaps="handled"
        enableResetScrollToCoords={false}
        enableAutomaticScroll={false} // ✅ ADD
        extraHeight={0} // ✅ ADD
        extraScrollHeight={0} // ✅ ADD
        overScrollMode="never"
        keyboardOpeningTime={0}
      >
        <StatusBar
          backgroundColor="#000"
          barStyle="dark-content"
          translucent={false}
        />
        {/* TOP IMAGE */}
        <ImageBackground
          source={require('../assets/login top.png')}
          style={styles.topWave}
          resizeMode="stretch"
        />

        {/* CONTENT */}
        <View style={styles.content}>
          <Text style={styles.title}>Welcome to HeloMed!</Text>
          <Text style={styles.subtitle}>Sign in to your account</Text>

          <View style={styles.inputContainer}>
            <Image
              source={require('../assets/mobile.png')}
              style={styles.icon}
            />
            <TextInput
              placeholder="Phone number"
              placeholderTextColor="#D3D3D3"
              keyboardType="number-pad"
              maxLength={10}
              style={styles.input}
              value={phone}
              onChangeText={handlePhoneChange}
              editable={!loading}
            />
          </View>

          <Text style={styles.hint}>
            Enter your registered phone number for getting OTP.
          </Text>
        </View>

        {/* BOTTOM SECTION */}
        <View style={styles.rowContainer}>
          <ImageBackground
            source={require('../assets/login buttom.png')}
            style={styles.bottomImage}
            resizeMode="stretch"
          />

          <View style={styles.textRow}>
            <Text style={styles.rightText}>Don’t have an account?</Text>
            <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
              <Text style={styles.link}> Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAwareScrollView>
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

export default Login;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#ffffff',
    paddingBottom: 0,
  },

  topWave: {
    width: '95%',
    height: height * 0.12,
  },

  content: {
    marginTop: height * 0.15,
    paddingHorizontal: 20,
    alignItems: 'center',
  },

  title: {
    fontSize: 30,
    fontWeight: '700',
    marginTop: 15,
    color: '#000',
  },

  subtitle: {
    fontSize: 14,
    marginTop: 20,
    marginBottom: 25,
    color: '#808080',
  },

  inputContainer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 25,
    paddingHorizontal: 15,
    height: 55,
    elevation: 6,
  },

  icon: {
    width: 20,
    height: 20,
    marginRight: 10,
  },

  input: {
    flex: 1,
    fontSize: 16,
    color: '#000',
  },

  hint: {
    color: '#888',
    marginTop: 30,
    fontSize: 12,
  },

  /* ✅ RESPONSIVE BOTTOM (NO UI CHANGE) */
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 'auto',
  },

  bottomImage: {
    width: width * 0.28,
    height: height * 0.34,
    marginRight: width * 0.08,
  },

  textRow: {
    marginTop: 30,
    alignItems: 'center',
  },

  rightText: {
    fontSize: 14,
    color: '#555',
  },

  link: {
    marginTop: 7,
    color: '#0444f5ff',
    fontWeight: '600',
  },
});
