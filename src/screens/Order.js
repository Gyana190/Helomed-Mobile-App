import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  TextInput,
  FlatList,
  Platform,
  ActivityIndicator,
} from 'react-native';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ScrollView } from 'react-native-gesture-handler';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import axios from 'axios';
import BASE_URL, { S3_BASE_URL } from '../constant/Url';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { io } from "socket.io-client";
import OrderRatingModal from '../components/OrderRatingModal';
import AppToast from '../components/AppTost';
const IMAGE_BASE_URL = S3_BASE_URL;


const mapOrderStatus = status => {
  switch (status) {
    case 1: // PLACED
      return 'Requesting';
    case 2: // ACCEPTED
    case 4: // PREPARING
    case 5: // READY_FOR_PICKUP
    case 6: // OUT_FOR_DELIVERY
      return 'Ongoing';
    case 7: // DELIVERED
      return 'Completed';
    case 3: // REJECTED
    case 8: // CANCELLED
      return 'Cancelled';
    default:
      return 'Requesting';
  }
};

const tabs = ['All', 'Active', 'Delivered', 'Cancelled'];

const parseOrderDate = timeString => {
  // "12:48, 18-12-2025"
  const datePart = timeString.split(', ')[1];
  const [day, month, year] = datePart.split('-');
  return new Date(year, month - 1, day);
};

/* ---------------- ORDER CARD ---------------- */
const OrderCard = ({ item }) => {
  const navigation = useNavigation();
  const getStatusImage = () => {
    switch (item.status) {
      case 'Requesting':
        return require('../assets/FrameYellow.png');
      case 'Ongoing':
        return require('../assets/FrameBlue.png');
      case 'Completed':
        return require('../assets/FrameGreen.png');
      case 'Cancelled':
        return require('../assets/Groupred.png');
      default:
        return require('../assets/FrameBlue.png');
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.cardHeaderRow}>
        <View style={styles.infoColumn}>
          <View style={styles.iconTextRow}>
            <Image source={require('../assets/persion.png')} style={styles.smallIcon} />
            <Text style={styles.nameText}>{item.name}</Text>
          </View>
          <View style={styles.iconTextRow}>
            <Image source={require('../assets/call.png')} style={styles.smallIcon} />
            <Text style={styles.detailText}>{item.phone}</Text>
          </View>
          <View style={styles.iconTextRow}>
            <Image source={require('../assets/managelocation.png')} style={styles.smallIcon} />
            <Text style={styles.detailText} numberOfLines={1}>
              {item.address}
            </Text>
          </View>
        </View>
        <View style={styles.rightHeader}>
          {/* Time */}
          <View style={styles.timeRow}>
            <Image source={require('../assets/time2.png')} style={styles.smallIcon} />
            <Text style={styles.timeText}>{item.time}</Text>
          </View>

          {/* Buttons Row */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.detailsBtn}
              onPress={() => {
                navigation.navigate('order_details', { order: item.fullOrder });
              }}
            >
              <Text style={styles.detailsText}>Details</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.trackBtn}
              onPress={() => {
                navigation.navigate('TrackOrder', {
                  order: item.fullOrder,
                  orderId: item.orderId || item.id,
                });
              }}
            >
              <Text style={styles.trackText}>Track</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <View style={styles.whiteContentBox}>
        <View style={styles.productScrollContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {item.products.map((img, index) => (
              <Image key={index} source={img} style={styles.productImage} />
            ))}
          </ScrollView>
        </View>
        <View style={styles.statusColumn}>
          <View style={styles.statusBadgeContainer}>
            <Image source={getStatusImage()} style={styles.statusFrameImage} />
            <Text style={styles.statusBadgeText}>{item.status}</Text>
          </View>
          <Text style={styles.orderIdText}>#{item.orderId || item.id}</Text>
          <Text style={styles.itemsCountText}>{item.items} Items</Text>
        </View>
      </View>
    </View>
  );
};

/* ---------------- SCREEN ---------------- */
const Order = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [activeTab, setActiveTab] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showPicker, setShowPicker] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeDateType, setActiveDateType] = useState(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { type = 'all' } = route.params || {};
  const [page, setPage] = useState(1);
  const limit = 10;
  const [hasMore, setHasMore] = useState(true);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [ratingTargetOrder, setRatingTargetOrder] = useState(null);
  const promptedCompletedOrdersRef = useRef(new Set());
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

  // ✅ 1. Hard Reset when navigation type changes
  useEffect(() => {
    setPage(1);
    setOrders([]);
    setHasMore(true);
  }, [type]);

  // ✅ 2. API Pagination and Initial Load
  useEffect(() => {
    fetchOrders();
  }, [page, type]);

  useEffect(() => {
    let socket;

    const connectSocket = async () => {
      try {
        const rawToken = await AsyncStorage.getItem("token");
        if (!rawToken) return;
        const cleanToken = rawToken.replace(/"/g, '').trim();

        socket = io("https://server.helomed.app/", {
          transports: ["websocket"],
          auth: {
            token: cleanToken
          },
          reconnection: true,
          reconnectionDelay: 1000,
        });

        socket.on("connect", () => {
          console.log("✅ Connected to User Room with Socket ID:", socket.id);
        });

        socket.on("order_placed", (payload) => {
          console.log("📦 Order Placed:", payload);
          fetchOrders();
        });

        socket.on("order_status_updated", (payload) => {
          console.log("📊 Order Status Update:", payload);

          let completedOrderToRate = null;

          setOrders((prevOrders) =>
            prevOrders.map((order) => {
              if (String(order.id) === String(payload.order_id)) {
                const mappedStatus = mapOrderStatus(payload.order_status);
                const updatedOrder = {
                  ...order,
                  status: mappedStatus,
                  fullOrder: {
                    ...order.fullOrder,
                    order_status: payload.order_status,
                  },
                };

                const promptKey = String(order.id);
                if (
                  mappedStatus === 'Completed' &&
                  order.status !== 'Completed' &&
                  !promptedCompletedOrdersRef.current.has(promptKey)
                ) {
                  completedOrderToRate = updatedOrder;
                }

                return {
                  ...updatedOrder,
                };
              }
              return order;
            })
          );

          if (completedOrderToRate) {
            const promptKey = String(completedOrderToRate.id);
            promptedCompletedOrdersRef.current.add(promptKey);
            setRatingTargetOrder(completedOrderToRate);
            setShowRatingModal(true);
          }
        });

        socket.on("payment_status_updated", (payload) => {
          console.log("💳 Payment Status Update:", payload);
          fetchOrders();
        });

        socket.on("connect_error", (err) => {
          console.log("❌ Socket Auth Error (Check if token is valid):", err.message);
        });

      } catch (error) {
        console.log("Socket setup error:", error);
      }
    };

    connectSocket();

    return () => {
      if (socket) {
        socket.disconnect();
        console.log("🔌 Socket Disconnected");
      }
    };
  }, [type]); // Added 'type' as dependency to ensure fresh sync on tab changes

  const fetchOrders = async () => {
    try {
      if (page === 1 && !isRefreshing) setInitialLoading(true);
      else setLoading(true);

      const token = await AsyncStorage.getItem('token');
      const response = await axios.get(
        `${BASE_URL}user-order/orders?type=${type}&page=${page}&limit=${limit}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        const apiOrders = response.data.data.orders;
        const formattedOrders = apiOrders.map(order => {
          const date = new Date(order.createdAt);
          const formattedTime = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}, ${String(date.getDate()).padStart(2, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${date.getFullYear()}`;
          return {
            id: order.id.toString(),
            orderId: order.order_number,
            name: order.retailer?.shop_name || 'N/A',
            phone: order.retailer?.phone || '',
            address: order.retailer?.full_address || '',
            time: formattedTime,
            status: mapOrderStatus(order.order_status),
            items: order.items?.length || 0,
            products: order.items?.map(item =>
              item.product_image
                ? {
                  uri: item.product_image.startsWith("http")
                    ? item.product_image
                    : IMAGE_BASE_URL + item.product_image,
                }
                : require('../assets/noimage.png')
            ) || [],
            fullOrder: order,
          };
        });

        setOrders(prev => (page === 1 ? formattedOrders : [...prev, ...formattedOrders]));
        if (formattedOrders.length < limit) setHasMore(false);
      }
    } catch (error) {
      console.log('Fetch Orders Error:', error);
    } finally {
      setLoading(false);
      setInitialLoading(false);
      setIsRefreshing(false);
    }
  };

  const loadMoreOrders = () => {
    if (!loading && hasMore && !isRefreshing) setPage(prev => prev + 1);
  };

  const onRefresh = () => {
    setIsRefreshing(true);
    setHasMore(true);
    if (page === 1) fetchOrders();
    else setPage(1);
  };

  const filteredOrders = orders.filter(order => {
    const orderDate = parseOrderDate(order.time);
    if (startDate && orderDate < new Date(startDate)) return false;
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      if (orderDate > end) return false;
    }
    if (activeTab === 'All') return true;
    if (activeTab === 'Active') return ['Requesting', 'Ongoing'].includes(order.status);
    if (activeTab === 'Delivered') return order.status === 'Completed';
    if (activeTab === 'Cancelled') return order.status === 'Cancelled';
    return true;
  });

  const onDateChange = (event, selectedDate) => {
    setShowPicker(false);
    if (!selectedDate) return;
    const formatted = selectedDate.toISOString().split('T')[0];
    if (activeDateType === 'start') setStartDate(formatted);
    if (activeDateType === 'end') setEndDate(formatted);
  };

  const clearDates = () => { setStartDate(''); setEndDate(''); };

  const handleRatingModalClose = () => {
    setShowRatingModal(false);
    setRatingTargetOrder(null);
  };

  const handleRatingSubmit = async (payload) => {
    try {
      const token = await AsyncStorage.getItem('token');

      if (!token) {
        showToast('error', 'Error', 'Please login again to submit feedback.');
        return;
      }

      const orderId = Number(payload?.order?.fullOrder?.id || payload?.order?.id);
      if (!orderId) {
        showToast('error', 'Error', 'Unable to identify order for feedback.');
        return;
      }

      const fallbackCustomerId = Number(
        payload?.order?.fullOrder?.customer_id ||
        payload?.order?.fullOrder?.user_id ||
        payload?.order?.fullOrder?.customer?.id ||
        payload?.order?.fullOrder?.user?.id
      );

      let customerId = fallbackCustomerId;

      if (!customerId) {
        try {
          const profileRes = await axios.get(`${BASE_URL}user/profile`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          customerId = Number(profileRes?.data?.data?.id || profileRes?.data?.id);
        } catch (profileError) {
          console.log('Profile lookup error for feedback:', profileError?.response?.data || profileError?.message);
        }
      }

      if (!customerId) {
        showToast('error', 'Error', 'Unable to identify customer for feedback.');
        return;
      }

      const deliveryComment = (payload?.deliveryComment || payload?.comment || '').trim();
      const retailerComment = (payload?.retailerComment || '').trim();

      await Promise.all([
        axios.post(
          `${BASE_URL}feedback/create-feedback`,
          {
            order_id: orderId,
            customer_id: customerId,
            target_role: 2,
            rating: Number(payload?.retailerRating),
            comment: retailerComment,
          },
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        ),
        axios.post(
          `${BASE_URL}feedback/create-feedback`,
          {
            order_id: orderId,
            customer_id: customerId,
            target_role: 4,
            rating: Number(payload?.deliveryPartnerRating),
            comment: deliveryComment,
          },
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        ),
      ]);

      showToast('success', 'Success', 'Feedback submitted successfully.');
      handleRatingModalClose();
    } catch (error) {
      const serverMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        'Unable to submit feedback. Please try again.';
      showToast('error', 'Error', serverMessage);
      console.log('Feedback submit error:', error?.response?.data || error?.message);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.screenHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image source={require('../assets/back.png')} style={styles.backButton} />
        </TouchableOpacity>
        <Text style={styles.screenTitle}>My Order</Text>
      </View>

      <View style={styles.dateRow}>
        <TouchableOpacity style={styles.clearButton} onPress={clearDates}><Text style={styles.clearText}>Clear</Text></TouchableOpacity>
        <TouchableOpacity style={styles.dateBox} onPress={() => { setActiveDateType('start'); setShowPicker(true); }}>
          <TextInput placeholder="Start date..." value={startDate} editable={false} style={styles.dateInput} placeholderTextColor="#999" />
          <Image source={require('../assets/calender.png')} style={styles.calendarIcon} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.dateBox} onPress={() => { setActiveDateType('end'); setShowPicker(true); }}>
          <TextInput placeholder="End date..." value={endDate} editable={false} style={styles.dateInput} placeholderTextColor="#999" />
          <Image source={require('../assets/calender.png')} style={styles.calendarIcon} />
        </TouchableOpacity>
      </View>

      <View style={styles.tabRow}>
        {tabs.map(tab => (
          <TouchableOpacity key={tab} onPress={() => setActiveTab(tab)} style={styles.tabItem}>
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
            {activeTab === tab && <View style={styles.activeUnderline} />}
          </TouchableOpacity>
        ))}
      </View>

      {initialLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#2e749a" />
        </View>
      ) : (
        <FlatList
          data={filteredOrders}
          extraData={orders} // ✅ Critical for silent re-render
          keyExtractor={(item) => item.id + item.status}
          showsVerticalScrollIndicator={false}
          onEndReached={loadMoreOrders}
          onEndReachedThreshold={0.3}
          refreshing={isRefreshing}
          onRefresh={onRefresh}
          contentContainerStyle={[{ paddingVertical: 16 }, filteredOrders.length === 0 && { flexGrow: 1, justifyContent: 'center' }]}
          renderItem={({ item }) => (
            <OrderCard item={item} />
          )}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Image source={require('../assets/noitem2.png')} style={styles.emptyImage} resizeMode="contain" />
              <Text style={styles.emptyText}>No orders found.</Text>
            </View>
          )}
        />
      )}

      {showPicker && (
        <DateTimePicker value={new Date()} mode="date" display={Platform.OS === 'ios' ? 'spinner' : 'default'} onChange={onDateChange} />
      )}

      <OrderRatingModal
        visible={showRatingModal}
        order={ratingTargetOrder}
        onClose={handleRatingModalClose}
        onSubmit={handleRatingSubmit}
      />

      <AppToast
        visible={toast.visible}
        type={toast.type}
        title={toast.title}
        message={toast.message}
        onHide={() => setToast(prev => ({ ...prev, visible: false }))}
      />
    </View>
  );
};

export default Order;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  screenHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 20 },
  backButton: { width: 20, height: 20 },
  screenTitle: { fontSize: 16, fontWeight: 'bold', marginLeft: 16 },
  dateRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, paddingHorizontal: 16, marginBottom: 14 },
  dateBox: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#2e749a', borderRadius: 6, paddingHorizontal: 10, height: 32 },
  dateInput: { fontSize: 11, padding: 0, marginRight: 6 },
  calendarIcon: { width: 14, height: 14, tintColor: '#2e749a' },
  tabRow: { flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderColor: '#e6e6e6', paddingHorizontal: 26 },
  tabItem: { alignItems: 'center', paddingBottom: 10 },
  tabText: { fontSize: 13, color: '#777' },
  activeTabText: { color: '#2e749a', fontWeight: '700' },
  activeUnderline: { marginTop: 6, height: 3, width: 30, borderRadius: 2, backgroundColor: '#2e749a' },
  card: { backgroundColor: '#4A86A8', borderRadius: 15, padding: 15, marginBottom: 16, marginHorizontal: 16 },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  infoColumn: { flex: 0.7 },
  iconTextRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  smallIcon: { width: 12, height: 12, marginRight: 8, resizeMode: 'contain' },
  nameText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  detailText: { color: '#E0E0E0', fontSize: 11 },
  timeRow: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start' },
  timeText: { color: '#fff', fontSize: 11 },
  whiteContentBox: { backgroundColor: '#fff', borderRadius: 12, flexDirection: 'row', padding: 5, alignItems: 'center', minHeight: 80 },
  productScrollContainer: { flex: 1, marginRight: 10, marginTop: 15 },
  productImage: { width: 45, height: 45, resizeMode: 'contain', marginRight: 8 },
  statusColumn: { alignItems: 'center', width: 100 },
  statusBadgeContainer: { width: 90, height: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  statusFrameImage: { marginLeft: 22, position: 'absolute', width: '100%', height: '100%', resizeMode: 'stretch' },
  statusBadgeText: { color: '#fff', fontSize: 11, fontWeight: '300', marginLeft: 12 },
  orderIdText: { marginLeft: 25, fontSize: 9, color: '#888', width: 130 },
  itemsCountText: { marginLeft: 25, fontSize: 10, color: '#888' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: -50 },
  emptyImage: { width: 200, height: 200, resizeMode: 'contain' },
  emptyText: { fontSize: 14, color: '#999', marginTop: 10, textAlign: 'center', padding: 20 },
  clearButton: { borderWidth: 1, borderColor: '#2e749a', backgroundColor: '#2e749a', borderRadius: 6, paddingHorizontal: 12, height: 32, justifyContent: 'center', alignItems: 'center' },
  clearText: { fontSize: 11, color: '#fff', fontWeight: '600' },
  rightHeader: { alignItems: 'flex-end', },
  actionRow: { flexDirection: 'row', marginTop: 6, gap: 9, },
  detailsBtn: {
    borderWidth: 1,
    borderColor: '#fff',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },

  detailsText: {
    color: '#fff',
    fontSize: 10,
  },

  trackBtn: {
    borderWidth: 1,
    borderColor: '#fff',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },

  trackText: {
    color: '#fff',
    fontSize: 10,
  },
});