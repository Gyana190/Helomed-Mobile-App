import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';

const Sos = () => {
  return (
    <View style={styles.container}>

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
      <TouchableOpacity style={styles.callContainer}>
        <View style={styles.phoneCircle}>
          <Image
            source={require('../assets/ambulancecall.png')}
            style={styles.phoneIcon}
            resizeMode="contain"
          />        
          </View>
        <Text style={styles.phoneNumber}>1234567</Text>
      </TouchableOpacity>

    </View>
  )
}


export default Sos;

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    marginBottom: 10,
  },
  redDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'red',
    marginBottom: 15,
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
    width:40,
    height:40,
  },
  phoneNumber: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2e749a',
  },
});