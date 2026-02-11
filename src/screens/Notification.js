import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

const NotificationItem = ({ title, message, time, imageSource, bgColor }) => (
  <TouchableOpacity style={styles.notificationCard}>
    {/* Container for your uploaded icon image */}
    <View style={[styles.iconContainer, { backgroundColor: bgColor }]}>
      <Image
        source={imageSource}
        style={styles.iconImage}
        resizeMode="contain"
      />
    </View>

    <View style={styles.contentContainer}>
      <View style={styles.headerRow}>
        <Text style={styles.notificationTitle}>{title}</Text>
        <Text style={styles.timeText}>{time}</Text>
      </View>
      <Text style={styles.messageText}>{message}</Text>
    </View>
  </TouchableOpacity>
);

const Notification = () => {
  const navigation = useNavigation();
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.screenHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image
            source={require('../assets/back.png')} // Replace with your back arrow image
            style={styles.backButton}
          />
        </TouchableOpacity>
        <Text style={styles.screenTitle}>Notifications</Text>
      </View>

      <ScrollView contentContainerStyle={styles.listPadding}>
        <NotificationItem
          title="New Order Received"
          message="Your have a new order from Jitendra Das for ₹ 700"
          time="2 mins ago"
          imageSource={require('../assets/notification1.png')} // Use your image file
          bgColor="#e8f8ef"
        />
        <NotificationItem
          title="Low Stock Alert"
          message="Dolo-650 stock is running low (10 strips remaining)"
          time="1 hour ago"
          imageSource={require('../assets/notification2.png')} // Use your image file
          bgColor="#fdedec"
        />
        <NotificationItem
          title="Payment Received"
          message="Weekly settlement of ₹ 4,000 has been credited to your wallet"
          time="yesterday"
          imageSource={require('../assets/notification3.png')} // Use your image file
          bgColor="#ebf5fb"
        />
      </ScrollView>
    </SafeAreaView>
  );
};

export default Notification;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  screenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  backButton: {
    width: 20,
    height: 20,
  },
  screenTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 15,
  },
  listPadding: {
    padding: 16,
  },
  notificationCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e1effa', // Light blue border from image
    alignItems: 'center',
    elevation: 3,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconImage: {
    width: 50,
    height: 50,
  },
  contentContainer: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
  },
  timeText: {
    fontSize: 12,
    color: '#8e8e8e',
  },
  messageText: {
    fontSize: 13,
    color: '#4a4a4a',
    lineHeight: 18,
  },
});
