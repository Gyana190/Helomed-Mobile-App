import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Image } from 'react-native';

const toastConfig = {
  success: {
    bg: '#3CCF7F',
    icon: require('../assets/done.png'),
  },
  error: {
    bg: '#E74C3C',
    icon: require('../assets/error.png'),
  },
  warning: {
    bg: '#F4C430',
    icon: require('../assets/warning.png'),
  },
};

const AppToast = ({ visible, type = 'success', title, message, onHide }) => {
  const slideAnim = useRef(new Animated.Value(-120)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(slideAnim, {
        toValue: 20,
        duration: 300,
        useNativeDriver: true,
      }).start();

      const timer = setTimeout(() => {
        Animated.timing(slideAnim, {
          toValue: -120,
          duration: 300,
          useNativeDriver: true,
        }).start(() => {
          onHide && onHide();
        });
      }, 2500);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  if (!visible) return null;

  const config = toastConfig[type];

  return (
    <Animated.View
      style={[
        styles.toastContainer,
        {
          backgroundColor: config.bg,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <Image source={config.icon} style={styles.icon} />

      <View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
      </View>
    </Animated.View>
  );
};

export default AppToast;

const styles = StyleSheet.create({
  toastContainer: {
    position: 'absolute',
    top: 0,
    left: 16,
    right: 16,
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 999,
    elevation: 6,
  },
  icon: {
    width: 32,
    height: 32,
    marginRight: 12,
  },
  title: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  message: {
    color: '#fff',
    fontSize: 12,
    marginTop: 2,
    opacity: 0.9,
  },
});
