import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

import Splash from '../screens/Splash';
import SignUp from '../screens/SignUp';
import login from '../screens/Login';
import Onbording from '../screens/Onbording';
import LoginVerification from '../screens/LoginVerification';
import EditAddress from '../screens/EditAddress';


const Stack = createStackNavigator();

const LoginStack = () => {
  return (
    <Stack.Navigator initialRouteName="FlashScreen" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="FlashScreen" component={Splash} />
      <Stack.Screen name="Login" component={login} />
      <Stack.Screen name="SignUp" component={SignUp} />
      <Stack.Screen name="Onbording" component={Onbording} />
      <Stack.Screen name="Loginverification" component={LoginVerification} />
      <Stack.Screen name='Edit_address' component={EditAddress} />
    </Stack.Navigator>
  );
};

export default LoginStack;
