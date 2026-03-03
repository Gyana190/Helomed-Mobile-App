import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ImageBackground,
  Dimensions,
  TextInput,
  TouchableOpacity,
  Image,
} from 'react-native';
import React, { useRef, useState } from 'react';
import axios from 'axios';
import BASE_URL from '../constant/Url';
import { useDispatch } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LOGIN_SUCCESS } from '../redux/actions/authActions';
import { useNavigation } from '@react-navigation/native';
import AppToast from '../components/AppTost'; // ✅ FIX NAME

const { width, height } = Dimensions.get('window');

const LoginVerification = ({ route }) => {
  const { phone } = route.params;
  const dispatch = useDispatch();
  const navigation = useNavigation();

  const [otp, setOtp] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const inputRefs = useRef([]);

  // ✅ SINGLE TOAST OBJECT (LIKE REFERENCE)
  const [toast, setToast] = useState({
    visible: false,
    type: 'success',
    title: '',
    message: '',
  });

  const showToast = (type, title, message) => {
    setToast({
      visible: true,
      type,
      title,
      message,
    });
  };

  // OTP input change
  const handleChange = (text, index) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    if (text && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && index > 0 && otp[index] === '') {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const verifyOtp = async () => {
    const enteredOtp = otp.join('');

    if (enteredOtp.length !== 4) {
      showToast('warning', 'Warning', 'Enter valid 4 digit OTP');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${BASE_URL}user/verify-otp`,
        { phone, otp: enteredOtp },
        { headers: { 'Content-Type': 'application/json' } },
      );

      const token = response.data?.token || response.data?.data?.token;

      if (token) {
        await AsyncStorage.setItem('token', token);
        await AsyncStorage.setItem('isLoggedIn', 'true');

        // ✅ SHOW TOAST FIRST
        showToast('success', 'Success!', 'Login successful');

        // ✅ DELAY AUTH CHANGE (IMPORTANT)
        setTimeout(() => {
          dispatch({ type: LOGIN_SUCCESS });
        }, 1200);
      } else {
        showToast('error', 'Error', 'Token not received');
      }
    } catch (error) {
      showToast('error', 'Error', 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      {/* ✅ TOAST AT TOP (LIKE REFERENCE) */}
      <AppToast
        visible={toast.visible}
        type={toast.type}
        title={toast.title}
        message={toast.message}
        onHide={() => setToast({ ...toast, visible: false })}
      />

      <ScrollView contentContainerStyle={styles.container}>
        <ImageBackground
          source={require('../assets/login top.png')}
          style={styles.topWave}
          resizeMode="stretch"
        />

        <View style={styles.content}>
          <Text style={styles.title}>Enter Verification Code</Text>
          <Text style={styles.subtitle}>
            We have sent you a 4 digit code on
          </Text>
          <Text style={styles.phone}>+91 {phone}</Text>

          <View style={styles.otpContainer}>
            {otp.map((value, index) => (
              <TextInput
                key={index}
                value={value}
                ref={ref => (inputRefs.current[index] = ref)}
                onChangeText={text =>
                  handleChange(text.replace(/[^0-9]/g, ''), index)
                }
                onKeyPress={e => handleKeyPress(e, index)}
                keyboardType="numeric"
                maxLength={1}
                style={styles.otpBox}
              />
            ))}
          </View>
        </View>

        <View style={styles.rowContainer}>
          <ImageBackground
            source={require('../assets/login buttom.png')}
            style={styles.bottomImage}
            resizeMode="stretch"
          />

          <TouchableOpacity
            style={styles.signupButtonWrapper}
            onPress={verifyOtp}
          >
            <Text style={styles.signupText}>Sign In</Text>
            <Image
              source={require('../assets/signup button.png')}
              style={styles.signupButton}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default LoginVerification;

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
    marginTop: 65,
    alignItems: 'center',
  },

  title: {
    fontSize: 25,
    fontWeight: '700',
    marginTop: 15,
    color: '#000',
  },
  subtitle: {
    fontSize: 14,
    marginTop: 20,
    marginBottom: 10,
    color: '#808080',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 25,
  },

  otpBox: {
    width: width * 0.13,
    height: 50,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    marginHorizontal: 5,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomImage: {
    width: width * 0.28,
    height: height * 0.34,
  },
  signupButtonWrapper: {
    marginTop: height * 0.05,
    flexDirection: 'row',
    marginLeft: width * 0.2,
  },
  signupButton: {
    height: height * 0.06,
    width: width * 0.3,
  },
  signupText: {
    marginTop: 10,
    fontSize: 22,
    fontWeight: '300',
    textAlign: 'center',
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 'auto',
  },
});
