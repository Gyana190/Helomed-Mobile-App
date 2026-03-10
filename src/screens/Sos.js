import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';

const Sos = () => {

  const makeCall = () => {
    const phoneNumber = 'tel:18001219102';
    Linking.openURL(phoneNumber);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      
      {/* Ambulance Image */}
      <Image
        source={require('../assets/ambulance.png')}
        style={styles.ambulanceImage}
        resizeMode="contain"
      />

      {/* Title */}
      <Text style={styles.title}>Need an Ambulance?</Text>

      {/* Subtitle */}
      <Text style={styles.subtitle}>
        In the case of emergency, dial the number below
      </Text>

      {/* Call Button */}
      <TouchableOpacity style={styles.callContainer} onPress={makeCall}>
        <View style={styles.phoneCircle}>
          <Image
            source={require('../assets/ambulancecall.png')}
            style={styles.phoneIcon}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.phoneNumber}> +1800-121-9102</Text>
      </TouchableOpacity>

    </ScrollView>
  );
};

export default Sos;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#f2f2f2',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  ambulanceImage: {
    width: 300,
    height: 200,
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 6,
    color: '#000',
  },
  subtitle: {
    fontSize: 12,
    color: '#5f7d95',
    textAlign: 'center',
    marginBottom: 20,
  },
  callContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  phoneCircle: {
    width: 45,
    height: 45,
    borderRadius: 25,
    backgroundColor: '#d4f5d2',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  phoneIcon: {
    width: 40,
    height: 40,
  },
  phoneNumber: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2e749a',
  },
});