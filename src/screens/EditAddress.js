import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Platform,
  PermissionsAndroid,
  Alert,
  Image,
  KeyboardAvoidingView,
  Linking,
} from 'react-native';
import MapView, { PROVIDER_GOOGLE } from 'react-native-maps';
import Geolocation from '@react-native-community/geolocation';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useRoute, useNavigation } from '@react-navigation/native';
import BASE_URL from '../constant/Url';


const GOOGLE_API_KEY = 'AIzaSyDpyclQV4dQAs4q2UcfnmZ2lwzXPmIVe7E';

const EditAddress = ({ onSave, onClose, hideTypeSelection = false }) => {
  const route = useRoute();
  const { address_id } = route.params || {};
  const navigation = useNavigation();

  const [location, setLocation] = useState({
    latitude: 20.2961,
    longitude: 85.8245,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });
  const [address, setAddress] = useState('');
  const [houseNumber, setHouseNumber] = useState('');
  const [landmark, setLandmark] = useState('');
  const [pincode, setPincode] = useState('');
  const [saveAs, setSaveAs] = useState('Store');
  const [phone, setPhone] = useState(route.params?.phone || '');



  const mapRef = useRef(null);
  const autocompleteRef = useRef(null);
  const isSearchingRef = useRef(false);
  const pauseReverseGeocodeRef = useRef(false);

  // ---------------- REVERSE GEOCODE ----------------
  const reverseGeocode = async (lat, lng) => {
    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${GOOGLE_API_KEY}`,
      );
      const json = await res.json();

      if (json.results && json.results.length > 0) {
        const firstResult = json.results[0];

        // Use first line of the address (usually street + number)
        let firstLine = '';
        if (
          firstResult.address_components &&
          firstResult.address_components.length > 0
        ) {
          // Join the first few components like street_number + route
          const streetNumber = firstResult.address_components.find(c =>
            c.types.includes('street_number'),
          )?.long_name;
          const route = firstResult.address_components.find(c =>
            c.types.includes('route'),
          )?.long_name;

          firstLine =
            streetNumber && route
              ? `${streetNumber}, ${route}`
              : firstResult.formatted_address;
        } else {
          firstLine = firstResult.formatted_address;
        }

        setAddress(firstLine);
        autocompleteRef.current?.setAddressText(firstLine);
      }
    } catch (e) {
      console.log(e);
    }
  };

  // ---------------- CURRENT LOCATION ----------------
 const getCurrentLocation = async () => {
  if (Platform.OS === 'android') {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    );

    if (granted === PermissionsAndroid.RESULTS.GRANTED) {
      // ✅ Permission granted → get location
      fetchLocation();
    } 
    else if (granted === PermissionsAndroid.RESULTS.DENIED) {
      // ❗ User denied (can ask again)
      Alert.alert(
        'Permission Required',
        'Location permission is required to fetch your address.',
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => navigation.goBack(),
          },
          { text: 'Try Again', onPress: getCurrentLocation },
        ]
      );
    } 
    else if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
      // 🚨 User selected "Don't ask again"
      Alert.alert(
        'Permission Blocked',
        'Please enable location permission from settings.',
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => navigation.goBack(),
          },
          {
            text: 'Open Settings',
            onPress: () => {
              Linking.openSettings(); // 🔥 important
            },
          },
        ]
      );
    }
  } else {
    fetchLocation(); // iOS
  }
};


const fetchLocation = () => {
  Geolocation.getCurrentPosition(
    position => {
      const { latitude, longitude } = position.coords;

      const region = {
        latitude,
        longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };

      mapRef.current?.animateToRegion(region, 1000);
      setLocation(region);
      reverseGeocode(latitude, longitude);
    },
    error => {
      console.log(error);
      Alert.alert('Error', 'Unable to fetch location');
    },
    { enableHighAccuracy: true, maximumAge: 10000 },
  );
};


  useEffect(() => {
    getCurrentLocation();
  }, []);

  // ---------------- CLEAR SEARCH ----------------
  const clearSearch = () => {
    autocompleteRef.current?.setAddressText('');
    setAddress('');
    pauseReverseGeocodeRef.current = true; // pause immediately
  };

  // GOOGLE AUTOCOMPLETE onChangeText for backspace deletion
  const handleInputChange = text => {
    setAddress(text);
    pauseReverseGeocodeRef.current = text === '' ? true : false;
  };

  // ---------------- SAVE ADDRESS ----------------
  const handleSave = async () => {
    if (Platform.OS === 'android') {
      const hasLocationPermission = await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      );

      if (!hasLocationPermission) {
        Alert.alert(
          'Permission Required',
          'Please enable location permission to save address.',
          [
            { text: 'Cancel', style: 'cancel', onPress: () => navigation.goBack() },
            {
              text: 'Open Settings',
              onPress: () => {
                Linking.openSettings();
              },
            },
          ],
        );
        return;
      }
    }

    const data = {
      full_address: address,
      latitude: location.latitude,
      longitude: location.longitude,
      house_number: houseNumber,
      landmark,
      pincode,
      // If hidden, default to "Home", otherwise use the state
      address_type: hideTypeSelection ? 'Home' : saveAs,
      phone,
    };

    console.log('Sending Data:', data);
    // 🔥 If used inside Signup (onSave exists)
    if (onSave) {
      onSave(data);
      onClose && onClose();
      return;
    }

    // 🔥 Otherwise normal logged-in flow
    try {
      const token = await AsyncStorage.getItem('token');

      if (!token) {
        Alert.alert('Error', 'User not authenticated');
        return;
      }

      let response;

      if (address_id) {
        response = await axios.put(
          `${BASE_URL}user-address/address/${address_id}`,
          data,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        Alert.alert('Success', 'Address updated successfully!');
      } else {
        response = await axios.post(
          `${BASE_URL}user-address/address`,
          data,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        Alert.alert('Success', 'Address added successfully!');
      }

      navigation.goBack();

    } catch (error) {
      console.log('Address Save Error:', error.response?.data || error.message);
      Alert.alert('Error', 'Something went wrong');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      {onClose && (
        <TouchableOpacity
          onPress={onClose}
          style={{ padding: 12, alignSelf: 'flex-end' }}
        >
          <Image
            source={require('../assets/close.png')} // 🔴 your cross icon
            style={{ width: 28, height: 28, tintColor: '#0B2E8C' }}
            resizeMode="contain"
          />
        </TouchableOpacity>
      )}
      {/* MAP */}
      <View style={{ height: '45%' }}>
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={{ flex: 1 }}
          region={location}
          showsUserLocation={true}
          followsUserLocation={true}
          onRegionChangeComplete={region => {
            const movedLat =
              Math.abs(region.latitude - location.latitude) > 0.00001;
            const movedLng =
              Math.abs(region.longitude - location.longitude) > 0.00001;

            setLocation({
              latitude: region.latitude,
              longitude: region.longitude,
              latitudeDelta: region.latitudeDelta,
              longitudeDelta: region.longitudeDelta,
            });

            // Only reverse geocode if not paused
            if (pauseReverseGeocodeRef.current && (movedLat || movedLng)) {
              pauseReverseGeocodeRef.current = false; // unpause
              reverseGeocode(region.latitude, region.longitude); // reverse geocode **first move immediately**
              isSearchingRef.current = false;
              return; // exit, prevent double call
            }

            // Normal reverse geocode when not paused
            if (
              !isSearchingRef.current &&
              !pauseReverseGeocodeRef.current &&
              (movedLat || movedLng)
            ) {
              reverseGeocode(region.latitude, region.longitude);
            }

            isSearchingRef.current = false;
          }}
        />
        {/* CENTER PIN */}
        <Image source={require('../assets/pin.png')} style={styles.centerPin} />
      </View>

      {/* ADDRESS DETAILS */}
      <KeyboardAvoidingView style={styles.bottomContainer}>
        <GooglePlacesAutocomplete
          ref={autocompleteRef}
          placeholder="Search address"
          fetchDetails
          enablePoweredByContainer={false}
          nearbyPlacesAPI="GooglePlacesSearch"
          debounce={300}
          onPress={(data, details = null) => {
            if (!details) return;

            isSearchingRef.current = true;
            const newRegion = {
              latitude: details.geometry.location.lat,
              longitude: details.geometry.location.lng,
              latitudeDelta: 0.01, // small zoom
              longitudeDelta: 0.01,
            };

            setAddress(data.description);
            setLocation(newRegion);
            mapRef.current?.animateToRegion(newRegion, 1000);
          }}
          query={{
            key: GOOGLE_API_KEY,
            language: 'en',
            components: 'country:in',
          }}
          renderRightButton={() => (
            <TouchableOpacity
              onPress={clearSearch}
              style={{ paddingHorizontal: 10 }}
            >
              <Image
                source={require('../assets/close.png')}
                style={{ width: 16, height: 16 }}
                resizeMode="contain"
              />
            </TouchableOpacity>
          )}
          textInputProps={{
            value: address,
            onChangeText: handleInputChange,
            placeholderTextColor: '#ADADAD',
            style: { color: '#000', fontSize: 14, flex: 1 },
          }}
          styles={{
            container: { flex: 0 },
            textInputContainer: {
              flexDirection: 'row',
              alignItems: 'center',
              borderWidth: 1,
              borderColor: '#C9D7F7',
              borderRadius: 10,
              marginBottom: 10,
              paddingLeft: 10,
            },
            textInput: { paddingVertical: 12 },
            listView: { backgroundColor: '#fff' },
          }}
        />

        <TextInput
          style={styles.input}
          placeholder="Plot / House Number"
          value={houseNumber}
          onChangeText={setHouseNumber}
          placeholderTextColor="#ADADAD"
        />
        <TextInput
          style={styles.input}
          placeholder="Pincode"
          value={pincode}
          keyboardType="number-pad"
          maxLength={6}
          onChangeText={text => setPincode(text.replace(/[^0-9]/g, ''))}
          placeholderTextColor="#ADADAD"
        />

        <TextInput
          style={styles.input}
          placeholder="Landmark (Optional)"
          value={landmark}
          onChangeText={setLandmark}
          placeholderTextColor="#ADADAD"
        />

        {!hideTypeSelection && (
          <>
            <Text style={{ marginTop: 10, fontWeight: '500' }}>Save as</Text>
            <View style={styles.saveAsContainer}>
              {['Home', 'Office', 'Others'].map(option => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.saveAsBtn,
                    saveAs === option && styles.activeSaveAsBtn,
                  ]}
                  onPress={() => setSaveAs(option)}
                >
                  <Text
                    style={[
                      styles.saveAsText,
                      saveAs === option && styles.activeSaveAsText,
                    ]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>Save address</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default EditAddress;

const styles = StyleSheet.create({
  bottomContainer: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#C9D7F7',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 14,
    marginTop: 10,
    color: '#000',
  },
  saveAsContainer: {
    flexDirection: 'row',
    marginTop: 10,
    justifyContent: 'space-between',
    marginStart: 15,
  },
  saveAsBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#C9D7F7',
    borderRadius: 8,
    paddingVertical: 12,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  saveBtn: {
    backgroundColor: '#0B2E8C',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 20,
  },
  saveBtnText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 16,
  },
  centerPin: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 40,
    height: 40,
    marginLeft: -20,
    marginTop: -40,
    resizeMode: 'contain',
  },
  outlineStoreBtn: {
    borderWidth: 1,
    borderColor: '#0B2E8C',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 6,
    alignSelf: 'flex-start', // keeps button small
    backgroundColor: '#fff',
  },

  outlineStoreText: {
    color: '#0B2E8C',
    fontSize: 13,
    fontWeight: '500',
  },
  saveAsBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#C9D7F7',
    borderRadius: 8,
    paddingVertical: 10,
    marginHorizontal: 5,
    alignItems: 'center',
    backgroundColor: '#fff',
  },

  saveAsText: {
    color: '#0B2E8C',
    fontSize: 13,
    fontWeight: '500',
  },

  activeSaveAsBtn: {
    backgroundColor: '#0B2E8C',
    borderColor: '#0B2E8C',
  },

  activeSaveAsText: {
    color: '#fff',
  },
});
