import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import TabNavigation from '../components/TabNavigatation';
import Notification from '../screens/Notification';
import EditAddress from '../screens/EditAddress';
import Cart from '../screens/Cart';
import BestPics from '../screens/BestPics';
import DiabeticEssential from '../screens/DiabeticEssential';
import HelthArticles from '../screens/HelthArticles';
import MedicinesSupplements from '../screens/MedicineSupplements';
import ManageAddress from '../screens/ManageAdderes'

const Stack = createStackNavigator();

const AuthStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={TabNavigation} />
      <Stack.Screen name='Notification' component={Notification}/>
      <Stack.Screen name='Edit_address' component={EditAddress}/>
      <Stack.Screen name='cart' component={Cart}/>
      <Stack.Screen name='bestpics' component={BestPics}/>
      <Stack.Screen name='diabetic_essential' component={DiabeticEssential}/>
      <Stack.Screen name='Helth_Articles' component={HelthArticles}/>
      <Stack.Screen name='medicine_category' component={MedicinesSupplements}/>
      <Stack.Screen name='manage_adress' component={ManageAddress}/>
      {/* Add more screens for logged-in users here */}
      {/* <Stack.Screen name="ProductDetails" component={ProductDetails} /> */}
    </Stack.Navigator>
  );
};

export default AuthStack;
