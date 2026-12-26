import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import TabNavigation from '../components/TabNavigatation';
import Notification from '../screens/Notification';
import EditAddress from '../screens/EditAddress';
import Cart from '../screens/Cart';
import BestPics from '../screens/BestPics';
import HelthArticles from '../screens/HelthArticles';
import MedicinesSupplements from '../screens/MedicineSupplements';
import ManageAddress from '../screens/ManageAdderes';
import PaymentMethod from '../screens/PaymentMethod';
import OrderConfirm from '../screens/OrderConfirm';
import HomeSearch from '../screens/HomeSearch';
import OrderDetails from '../screens/OrderDetails';
import Wishlist from '../screens/Wishlist';
import ProductDetails from '../screens/ProductDetails';
import PharmacyDetails from '../screens/PharmacyDetails';
import EditProfile from '../screens/EditProfile';
import TrackOrder from '../screens/TrackOrder';
import HairCareViewAll from '../screens/HairCareViewAll';
import ViewProductbyStore from '../screens/ViewProductbyStore';
import MyPrescription from '../screens/MyPrescription';
import TransactionHistory from '../screens/TransactionHistory';
import MyRatings from '../screens/MyRatings';
import AboutUs from '../screens/AboutUs';
import Help from '../screens/Help';



const Stack = createStackNavigator();

const AuthStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={TabNavigation} />
      <Stack.Screen name='Notification' component={Notification}/>
      <Stack.Screen name='Edit_address' component={EditAddress}/>
      <Stack.Screen name='cart' component={Cart}/>
      <Stack.Screen name='bestpics' component={BestPics}/>
      <Stack.Screen name='Helth_Articles' component={HelthArticles}/>
      <Stack.Screen name='medicine_category' component={MedicinesSupplements}/>
      <Stack.Screen name='manage_adress' component={ManageAddress}/>
      <Stack.Screen name='payment_method' component={PaymentMethod}/>
      <Stack.Screen name='order_placed' component={OrderConfirm}/>
      <Stack.Screen name='Search_Page' component={HomeSearch}/>
      <Stack.Screen name='order_details' component={OrderDetails}/>
      <Stack.Screen name='Wishlist' component={Wishlist}/>
      <Stack.Screen name='ProductDetails' component={ProductDetails}/>
      <Stack.Screen name='PharmacyDetails' component={PharmacyDetails}/>
      <Stack.Screen name='EditProfile' component={EditProfile}/>
      <Stack.Screen name='TrackOrder' component={TrackOrder}/>
      <Stack.Screen name='Haircareviewall'component={HairCareViewAll}/>
      <Stack.Screen name='ViewProductbyStore' component={ViewProductbyStore}/>
      <Stack.Screen name='MyPrescription' component={MyPrescription}/>
      <Stack.Screen name='TransactionHistory' component={TransactionHistory}/>
      <Stack.Screen name='Myratings' component={MyRatings}/>
      <Stack.Screen name='AboutUs' component={AboutUs}/>
      <Stack.Screen name='Help' component={Help}/>
    </Stack.Navigator>
  );
};

export default AuthStack;
