import { Image, StatusBar, Text } from 'react-native';
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import Home from '../screens/Home';
import Wallet from '../screens/Wallet';
import Order from '../screens/Order';
import Profile from '../screens/Profile';
import Category from '../screens/Category'
import { SafeAreaView } from 'react-native-safe-area-context';

const Tab = createBottomTabNavigator();

const Tabnavigator = () => {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <StatusBar
        backgroundColor="#FFFFFF"
        barStyle="dark-content"
        translucent={false}
      />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarHideOnKeyboard: true,
          tabBarStyle: {
            height: 75,
            paddingBottom: 8,
            backgroundColor: '#FFFFFF',
            borderTopWidth: 1,
            borderTopColor: '#E5E5E5',
            elevation: 12,
          },

          tabBarLabel: ({ focused }) => (
            <Text
              style={{
                fontSize: 12,
                fontWeight: focused ? '700' : '500',
                color: focused ? '#0A5771' : '#555',
                marginTop: 2,
              }}
            >
              {route.name}
            </Text>
          ),

          tabBarIcon: ({ focused }) => {
            let iconSource;

            if (route.name === 'Home') {
              iconSource = focused
                ? require('../assets/active_home.png')
                : require('../assets/hometab.png');
            } else if (route.name === 'Category') {
              iconSource = focused
                ? require('../assets/categoryfill.png')
                : require('../assets/category.png');
            } else if (route.name === 'Wallet') {
              iconSource = focused
                ? require('../assets/activewallet.png')
                : require('../assets/wallet.png');
            } else if (route.name === 'Order') {
              iconSource = focused
                ? require('../assets/active_order.png')
                : require('../assets/order.png');
            } else if (route.name === 'Profile') {
              iconSource = focused
                ? require('../assets/active_profile.png')
                : require('../assets/profile.png');
            }

            return (
              <Image
                source={iconSource}
                style={{
                  width: 26,
                  height: 26,
                  resizeMode: 'contain',
                  marginTop: 8,
                }}
              />
            );
          },
        })}
      >
        <Tab.Screen name="Home" component={Home} />
        <Tab.Screen name="Category" component={Category} />
        <Tab.Screen name="Wallet" component={Wallet} />
        <Tab.Screen name="Order" component={Order} />
        <Tab.Screen name="Profile" component={Profile} />
      </Tab.Navigator>
    </SafeAreaView>
  );
};

export default Tabnavigator;
