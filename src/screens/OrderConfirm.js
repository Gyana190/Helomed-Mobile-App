import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

const OrderConfirm = () => {
  const navigation = useNavigation();

    useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('MainTabs'); 
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        
        {/* Success Image */}
        <Image
          source={require('../assets/orderconfirm.png')} 
          // 👆 replace with your exact image name
          style={styles.image}
          resizeMode="contain"
        />

        {/* Title */}
        <Text style={styles.title}>
          Order placed! We're on it.
        </Text>

        {/* Subtitle */}
        <Text style={styles.subtitle}>
          Your medicines will be delivered soon.
        </Text>

        {/* Explore Button */}
        <TouchableOpacity
          onPress={() => navigation.navigate('MainTabs')}
        >
          <Text style={styles.link}>Explore More</Text>
        </TouchableOpacity>

      </View>
    </SafeAreaView>
  );
};

export default OrderConfirm;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f4f7',
    justifyContent: 'center',
    alignItems: 'center',
  },

  content: {
    alignItems: 'center',
    paddingHorizontal: 30,
  },

  image: {
    width: 220,
    height: 220,
    marginBottom: 25,
  },

  title: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },

  subtitle: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    marginBottom: 18,
  },

  link: {
    fontSize: 13,
    color: '#1f6fae',
    textDecorationLine: 'underline',
  },
});
