// import React, { useEffect, useRef } from 'react';
// import { View, Text, StyleSheet, ActivityIndicator, Animated } from 'react-native';
// import { StackNavigationProp } from '@react-navigation/stack';


// type SplashScreenNavigationProp = StackNavigationProp<any, 'Splash'>;

// type Props = {
//   navigation: SplashScreenNavigationProp;
// };

// const Splash: React.FC<Props> = ({ navigation }) => {
//   const fadeAnim = useRef(new Animated.Value(0)).current;

//   useEffect(() => {
//     // Fade-in animation
//     Animated.timing(fadeAnim, {
//       toValue: 1,
//       duration: 1000,
//       useNativeDriver: true,
//     }).start();

//     // Navigate after 1.5 seconds
//     const timer = setTimeout(() => {
//       // navigation.replace('Login');
//     }, 1500);

//     return () => clearTimeout(timer);
//   }, [fadeAnim, navigation]);

//   return (
//     <View style={styles.container}>
//       <Text style={styles.title}>My App</Text>
//       <ActivityIndicator size="large" color="#05C4CF" />
//     </View>
//   );
// };

// export default Splash;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: '#fff',
//   },
//   title: {
//     fontSize: 28,
//     fontWeight: 'bold',
//     marginBottom: 20,
//     color: '#05C4CF',
//   },
// });



import { View, Text, StyleSheet, Image } from 'react-native'
import React, { useEffect } from 'react'

const Splash = ({navigation}) => {
    useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace("Onbording");   
    }, 2000);

    return () => clearTimeout(timer); 
  }, []);

  return (
    <View style={styles.container}>
      <Image source={require("../assets/Splash logo.png")}
      style={styles.logo}
      resizeMode="center"/>
    </View>
  )
};
export default Splash;


const styles = StyleSheet.create({
  container:{
    flex:1,
    backgroundColor: "#276D96",
    justifyContent:"center",
    alignItems:"center"
  },
  logo:{
   width:"70%",
   height:"70%",
  }
})