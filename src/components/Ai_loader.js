import React from 'react';
import { View, ActivityIndicator, StyleSheet, Modal, Text } from 'react-native';

const Ai_loader = ({ loading }) => {
  return (
    <Modal
      transparent={true}
      animationType={'fade'}
      visible={loading}
      onRequestClose={() => {}}
    >
      <View style={styles.modalBackground}>
        <View style={styles.activityIndicatorWrapper}>
          <ActivityIndicator animating={loading} size="large" color="green" />
          <Text
            style={{
              color: 'black',
              fontWeight: '600',
              fontSize: 16,
              marginTop: 15,
            }}
          >
            Loading..
          </Text>
        </View>
      </View>
    </Modal>
  );
};

export default Ai_loader;

const styles = StyleSheet.create({
  modalBackground: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  activityIndicatorWrapper: {
    backgroundColor: '#FFFFFF',
    height: 120,
    width: 120,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
