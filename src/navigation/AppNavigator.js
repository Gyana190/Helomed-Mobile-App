import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AuthStack from './AuthStack';
import LoginStack from './LoginStack';
import { LOGIN_SUCCESS } from '../redux/actions/authActions';



const Appnavigator = () => {
  const dispatch = useDispatch();
  const isLoggedIn = useSelector(state => state.auth.isLoggedIn);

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

  return (
    <NavigationContainer>
      {isLoggedIn ? <AuthStack /> : <LoginStack />}
      {/* <LoginStack /> */}
    </NavigationContainer>
  );
};

export default Appnavigator;
