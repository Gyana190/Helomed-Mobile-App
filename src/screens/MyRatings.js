import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import BASE_URL from '../constant/Url';
import AppToast from '../components/AppTost';

const STAR_FILLED = require('../assets/starfilled.png');
const STAR_OUTLINE = require('../assets/staroutline.png');

const formatDate = isoDate => {
  if (!isoDate) return '';

  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');

  return `${day}-${month}-${year} ${hour}:${minute}`;
};

const MyRatings = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const [loading, setLoading] = useState(true);
  const [ratings, setRatings] = useState([]);
  const [toast, setToast] = useState({
    visible: false,
    type: 'success',
    title: '',
    message: '',
  });

  const showToast = (type, title, message) => {
    setToast({
      visible: true,
      type,
      title,
      message,
    });
  };

  const getCustomerId = async token => {
    if (route.params?.customerId) {
      return Number(route.params.customerId);
    }

    const profileRes = await axios.get(`${BASE_URL}user/profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return Number(
      profileRes?.data?.data?.id ||
      profileRes?.data?.id ||
      profileRes?.data?.user?.id,
    );
  };

  const fetchRatings = async () => {
    try {
      setLoading(true);

      const token = await AsyncStorage.getItem('token');

      if (!token) {
        showToast('error', 'Error', 'Please login again');
        setRatings([]);
        return;
      }

      const customerId = await getCustomerId(token);

      if (!customerId) {
        showToast('error', 'Error', 'Unable to identify customer');
        setRatings([]);
        return;
      }

      const response = await axios.get(
        `${BASE_URL}feedback/customer/get-all?customerId=${customerId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.data?.success) {
        setRatings(response.data?.data || []);
      } else {
        setRatings([]);
      }
    } catch (error) {
      console.log('My Ratings fetch error:', error?.response?.data || error?.message);
      showToast('error', 'Error', 'Unable to load ratings');
      setRatings([]);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchRatings();
    }, []),
  );

  const renderStars = rating => {
    const numericRating = Number(rating) || 0;

    return (
      <View style={styles.starsRow}>
        {[0, 1, 2, 3, 4].map(index => (
          <Image
            key={index}
            source={index < numericRating ? STAR_FILLED : STAR_OUTLINE}
            style={styles.starIcon}
          />
        ))}
      </View>
    );
  };

  const renderFeedbackSection = (title, feedbackList) => {
    if (!feedbackList || feedbackList.length === 0) {
      return null;
    }

    return (
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>{title}</Text>

        {feedbackList.map((feedback, index) => (
          <View style={styles.feedbackCard} key={`${feedback.id || index}-${index}`}>
            <View style={styles.feedbackHeaderRow}>
              <Text style={styles.feedbackName} numberOfLines={1}>
                {feedback?.reviewed_to?.name || 'Unknown'}
              </Text>
              <Text style={styles.feedbackRole}>
                {feedback?.reviewed_to?.role || ''}
              </Text>
            </View>

            <View style={styles.ratingRow}>
              {renderStars(feedback?.rating)}
              <Text style={styles.ratingValue}>{Number(feedback?.rating) || 0}/5</Text>
            </View>

            <Text style={styles.commentText}>
              {feedback?.comment ? feedback.comment : 'No comment'}
            </Text>

            <Text style={styles.dateText}>{formatDate(feedback?.createdAt)}</Text>
          </View>
        ))}
      </View>
    );
  };

  const renderOrderCard = ({ item }) => {
    const productNames = (item?.product_names || []).join(', ');
    const retailerFeedback = item?.feedbacks?.retailer_feedback || [];
    const deliveryFeedback = item?.feedbacks?.delivery_boy_feedback || [];
    const allFeedback = [...retailerFeedback, ...deliveryFeedback];
    const totalFeedbackCount = allFeedback.length;
    const averageRating = totalFeedbackCount
      ? (
        allFeedback.reduce((sum, feedback) => sum + (Number(feedback?.rating) || 0), 0) /
        totalFeedbackCount
      ).toFixed(1)
      : '0.0';

    return (
      <View style={styles.orderCard}>
        <View style={styles.orderHeaderRow}>
          <Text style={styles.orderNumber}>{item?.order?.order_number || 'N/A'}</Text>
          <Text style={styles.feedbackCount}>Avg: {averageRating}</Text>
        </View>

        <Text style={styles.productNames}>
          Products: {productNames || 'N/A'}
        </Text>

        {renderFeedbackSection('Retailer Feedback', retailerFeedback)}
        {renderFeedbackSection('Delivery Feedback', deliveryFeedback)}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image
            source={require('../assets/back.png')}
            style={styles.backButton}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Ratings</Text>
      </View>

      {loading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#2e749a" />
        </View>
      ) : (
        <FlatList
          data={ratings}
          keyExtractor={(item, index) => String(item?.order?.id || index)}
          contentContainerStyle={[
            styles.listContent,
            ratings.length === 0 && styles.emptyListContent,
          ]}
          renderItem={renderOrderCard}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Image
                source={require('../assets/noitem2.png')}
                style={styles.emptyImage}
                resizeMode="contain"
              />
              <Text style={styles.emptyText}>No ratings found.</Text>
            </View>
          }
        />
      )}

      <AppToast
        visible={toast.visible}
        type={toast.type}
        title={toast.title}
        message={toast.message}
        onHide={() => setToast(prev => ({ ...prev, visible: false }))}
      />
    </SafeAreaView>
  );
};

export default MyRatings;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f7fb',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#ebeff5',
  },
  backButton: {
    width: 20,
    height: 20,
  },
  headerTitle: {
    marginLeft: 14,
    fontSize: 17,
    fontWeight: '700',
    color: '#11263c',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 14,
    paddingBottom: 28,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e7edf5',
  },
  orderHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderNumber: {
    flex: 1,
    color: '#1a3550',
    fontSize: 13,
    fontWeight: '700',
    marginRight: 10,
  },
  feedbackCount: {
    color: '#2e749a',
    fontSize: 12,
    fontWeight: '600',
  },
  productNames: {
    marginTop: 8,
    fontSize: 12,
    color: '#4f6073',
  },
  sectionContainer: {
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 12,
    color: '#27445f',
    fontWeight: '700',
    marginBottom: 8,
  },
  feedbackCard: {
    backgroundColor: '#f8fbff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2ecf7',
    padding: 10,
    marginBottom: 8,
  },
  feedbackHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  feedbackName: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#1b344d',
    marginRight: 8,
  },
  feedbackRole: {
    fontSize: 10,
    fontWeight: '700',
    color: '#5f7891',
  },
  ratingRow: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starIcon: {
    width: 15,
    height: 15,
    marginRight: 2,
    resizeMode: 'contain',
  },
  ratingValue: {
    marginLeft: 6,
    fontSize: 11,
    fontWeight: '600',
    color: '#3b566f',
  },
  commentText: {
    marginTop: 8,
    fontSize: 12,
    color: '#3e4f60',
    lineHeight: 17,
  },
  dateText: {
    marginTop: 7,
    fontSize: 10,
    color: '#7e90a3',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  emptyImage: {
    width: 180,
    height: 180,
  },
  emptyText: {
    marginTop: 10,
    fontSize: 14,
    color: '#7990a7',
  },
});