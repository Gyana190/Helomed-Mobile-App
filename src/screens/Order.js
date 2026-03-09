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
import React, { useState, useEffect } from 'react';
import { ScrollView } from 'react-native-gesture-handler';
import { useNavigation, useRoute } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import axios from 'axios';
import BASE_URL from '../constant/Url';
import AsyncStorage from '@react-native-async-storage/async-storage';
import socket from '../components/Socket';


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
  // Logic to determine status badge color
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
      {/* Top Header Info */}
      <View style={styles.cardHeaderRow}>
        <View style={styles.infoColumn}>
          <View style={styles.iconTextRow}>
            <Image
              source={require('../assets/persion.png')}
              style={styles.smallIcon}
            />
            <Text style={styles.nameText}>{item.name}</Text>
          </View>
          <View style={styles.iconTextRow}>
            <Image
              source={require('../assets/call.png')}
              style={styles.smallIcon}
            />
            <Text style={styles.detailText}>{item.phone}</Text>
          </View>
          <View style={styles.iconTextRow}>
            <Image
              source={require('../assets/location.png')}
              style={styles.smallIcon}
            />
            <Text style={styles.detailText} numberOfLines={1}>
              {item.address}
            </Text>
          </View>
        </View>

        <View style={styles.timeRow}>
          <Image
            source={require('../assets/time2.png')}
            style={styles.smallIcon}
          />
          <Text style={styles.timeText}>{item.time}</Text>
        </View>
      </View>

      {/* White Content Box */}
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
          <Text style={styles.orderIdText}>
            #{item.orderId || item.id}
          </Text>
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



  const { type = 'all' } = route.params || {};

  const [page, setPage] = useState(1);
  const limit = 10;
  const [hasMore, setHasMore] = useState(true);

  // ✅ ADD THIS HERE
  useEffect(() => {
    setPage(1);
    setOrders([]);
    setHasMore(true);
  }, [type])

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const token = await AsyncStorage.getItem('token');

      // Call API to update status
      const response = await axios.put(
        `${BASE_URL}retailer-order/orders/${orderId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        // Update the order status in state immediately
        setOrders(prevOrders =>
          prevOrders.map(order => {
            if (order.id === orderId.toString()) { // ensure numeric comparison
              return {
                ...order,
                status: mapOrderStatus(newStatus), // map the numeric code to string
                fullOrder: {
                  ...order.fullOrder,
                  order_status: newStatus,
                },
              };
            }
            return order;
          })
        );
      }
    } catch (err) {
      console.log('Error updating order status:', err);
    }
  };



  const fetchOrders = async () => {
    try {
      if (page === 1) {
        setInitialLoading(true);
      } else {
        setLoading(true);
      }

      const token = await AsyncStorage.getItem('token');

      const response = await axios.get(
        `${BASE_URL}user-order/orders?type=${type}&page=${page}&limit=${limit}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.data.success) {
        const apiOrders = response.data.data.orders;

        const formattedOrders = apiOrders.map(order => {
          const date = new Date(order.createdAt);

          const hours = String(date.getHours()).padStart(2, '0');
          const minutes = String(date.getMinutes()).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const year = date.getFullYear();

          const formattedTime = `${hours}:${minutes}, ${day}-${month}-${year}`;

          return {
            id: order.id.toString(),
            orderId: order.order_number,
            name: order.retailer?.shop_name || 'N/A',
            phone: order.retailer?.phone || '',
            address: order.retailer?.full_address || '',
            time: formattedTime,
            status: mapOrderStatus(order.order_status),
            items: order.items?.length || 0,
            products:
              order.items?.map(item =>
                item.product_image
                  ? { uri: item.product_image }
                  : require('../assets/noimage.png')
              ) || [],
            fullOrder: order,
          };
        });
        setOrders(prev => {
          if (page === 1) return formattedOrders;

          const newOrders = formattedOrders.filter(
            newOrder => !prev.some(o => o.id === newOrder.id)
          );

          return [...prev, ...newOrders];
        });

        // check if more data exists
        if (formattedOrders.length < limit) {
          setHasMore(false);
        }
      }
    } catch (error) {
      console.log('Fetch Orders Error:', error);
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  const loadMoreOrders = () => {
    if (!loading && hasMore) {
      setPage(prev => prev + 1);
    }
  };

  useEffect(() => {
    fetchOrders(); // initial fetch

    const interval = setInterval(fetchOrders, 10000);

    socket.on('connect', async () => {
      console.log('Socket connected:', socket.id);

      const token = await AsyncStorage.getItem('token');

      // ✅ Join room
      socket.emit('join_room', {
        token: token,
        role: 'retailer',
      });
    });


    // 🟢 ORDER STATUS UPDATE
    socket.on('order_status_updated', (updatedOrder) => {
      console.log('Socket Update:', updatedOrder);

      setOrders(prevOrders =>
        prevOrders.map(order => {
          if (order.id === updatedOrder.order_id?.toString()) {
            return {
              ...order,
              status: mapOrderStatus(updatedOrder.order_status),
              fullOrder: {
                ...order.fullOrder,
                order_status: updatedOrder.order_status,
              },
            };
          }
          return order;
        })
      );
    });

    socket.onAny((event, ...args) => {
      console.log('Received event:', event, args);
    });


    // 🔴 CLEANUP
    return () => {
      clearInterval(interval);
      socket.off('order_status_updated');
      socket.off('connect');
      socket.offAny();
    };
  }, [type, page]);



  const filteredOrders = orders.filter(order => {
    const orderDate = parseOrderDate(order.time);

    if (startDate) {
      const start = new Date(startDate);
      if (orderDate < start) return false;
    }

    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      if (orderDate > end) return false;
    }

    if (activeTab === 'All') return true;

    if (activeTab === 'Active')
      return ['Requesting', 'Ongoing'].includes(order.status);

    if (activeTab === 'Delivered')
      return order.status === 'Completed';

    if (activeTab === 'Cancelled')
      return order.status === 'Cancelled';

    return true;
  });

  // ✅ FIXED: DATE PICKER LOGIC
  const onDateChange = (event, selectedDate) => {
    setShowPicker(false);
    if (!selectedDate) return; // ✅ handle dismiss
    const formatted = selectedDate.toISOString().split('T')[0]; // YYYY-MM-DD
    if (activeDateType === 'start') setStartDate(formatted);
    if (activeDateType === 'end') setEndDate(formatted);
  };

  const clearDates = () => {
    setStartDate('');
    setEndDate('');
  };



  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.screenHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image
            source={require('../assets/back.png')}
            style={styles.backButton}
          />
        </TouchableOpacity>
        <Text style={styles.screenTitle}>My Order</Text>
      </View>

      {/* Date Filters */}
      <View style={styles.dateRow}>
        <TouchableOpacity style={styles.clearButton} onPress={clearDates}>
          <Text style={styles.clearText}>Clear</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.dateBox}
          onPress={() => {
            setActiveDateType('start');
            setShowPicker(true);
          }}
        >
          <TextInput
            placeholder="Start date..."
            value={startDate}
            editable={false}
            style={styles.dateInput}
            placeholderTextColor="#999"
          />
          <Image
            source={require('../assets/calender.png')}
            style={styles.calendarIcon}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.dateBox}
          onPress={() => {
            setActiveDateType('end');
            setShowPicker(true);
          }}
        >
          <TextInput
            placeholder="End date..."
            value={endDate}
            editable={false}
            style={styles.dateInput}
            placeholderTextColor="#999"
          />
          <Image
            source={require('../assets/calender.png')}
            style={styles.calendarIcon}
          />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {tabs.map(tab => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={styles.tabItem}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab && styles.activeTabText,
              ]}
            >
              {tab}
            </Text>
            {activeTab === tab && <View style={styles.activeUnderline} />}
          </TouchableOpacity>
        ))}
      </View>

      {/* Orders List */}
      {initialLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#2e749a" />
        </View>
      ) : (
        <FlatList
          data={filteredOrders}
          keyExtractor={(item) => item.id?.toString()}
          showsVerticalScrollIndicator={false}

          onEndReached={loadMoreOrders}
          onEndReachedThreshold={0.3}

          ListFooterComponent={
            loading ? (
              <Text style={{ textAlign: 'center', padding: 10 }}>
                Loading more orders...
              </Text>
            ) : null
          }

          contentContainerStyle={[
            { paddingVertical: 16 },
            filteredOrders.length === 0 && {
              flexGrow: 1,
              justifyContent: 'center',
              alignItems: 'center',
            },
          ]}
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() =>
                navigation.navigate('order_details', {
                  order: item.fullOrder || item,
                  updateOrderStatus
                })
              }
            >
              <OrderCard item={item} />
            </TouchableOpacity>
          )}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Image
                source={require('../assets/noitem2.png')}
                style={styles.emptyImage}
                resizeMode="contain"
              />
              <Text style={styles.emptyText}>
                You haven't received any orders so far. Once customers place
                orders, they will appear here.
              </Text>
            </View>
          )}
        />
      )}

      {/* Date Picker */}
      {showPicker && (
        <DateTimePicker
          value={new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(event, date) => {
            setShowPicker(false);

            if (!date) return; // dismissed

            const formatted = date.toISOString().split('T')[0];

            if (activeDateType === 'start') {
              setStartDate(formatted);
            } else if (activeDateType === 'end') {
              setEndDate(formatted);
            }
          }}
        />
      )}
    </View>
  );
};

export default Order;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  // Main Container
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  // Screen Header & Navigation
  screenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  backButton: {
    width: 20,
    height: 20,
  },
  screenTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 16,
  },

  // Date Filter Row
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  dateBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2e749a',
    borderRadius: 6,
    paddingHorizontal: 10,
    height: 32,
  },
  dateInput: {
    fontSize: 11,
    padding: 0,
    marginRight: 6,
  },
  calendarIcon: {
    width: 14,
    height: 14,
    tintColor: '#2e749a',
  },

  // Tab Navigation
  tabRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderColor: '#e6e6e6',
    paddingHorizontal: 26,
  },
  tabItem: {
    alignItems: 'center',
    paddingBottom: 10,
  },
  tabText: {
    fontSize: 13,
    color: '#777',
  },
  activeTabText: {
    color: '#2e749a',
    fontWeight: '700',
  },
  activeUnderline: {
    marginTop: 6,
    height: 3,
    width: 30,
    borderRadius: 2,
    backgroundColor: '#2e749a',
  },

  // Order Card Container
  card: {
    backgroundColor: '#4A86A8',
    borderRadius: 15,
    padding: 15,
    marginBottom: 16,
    marginHorizontal: 16,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  // Left Info Column (Name, Phone, Address)
  infoColumn: {
    flex: 0.7,
  },
  iconTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  smallIcon: {
    width: 12,
    height: 12,
    marginRight: 8,
    resizeMode: 'contain',
  },
  nameText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  detailText: {
    color: '#E0E0E0',
    fontSize: 11,
  },

  // Right Header Info (Time)
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  timeText: {
    color: '#fff',
    fontSize: 11,
  },

  // White Content Box (Images & Status)
  whiteContentBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    flexDirection: 'row',
    padding: 5,
    alignItems: 'center',
    minHeight: 80,
  },
  productScrollContainer: {
    flex: 1,
    marginRight: 10,
    marginTop: 15,
  },
  productImage: {
    width: 45,
    height: 45,
    resizeMode: 'contain',
    marginRight: 8,
  },

  // Status Badge (Using PNG Frames)
  statusColumn: {
    alignItems: 'center',
    width: 100,
  },
  statusBadgeContainer: {
    width: 90,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  statusFrameImage: {
    marginLeft: 22,
    position: 'absolute',
    width: '100%',
    height: '100%',
    resizeMode: 'stretch',
  },
  statusBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '300',
    marginLeft: 12, // Aligns text inside the asymmetric frame
  },
  orderIdText: {
    marginLeft: 25,
    fontSize: 9,
    color: '#888',
    width: 130,
  },
  itemsCountText: {
    marginLeft: 25,
    fontSize: 10,
    color: '#888',
  },
  // Add these to the end of your styles object
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -50, // Centers it better visually
  },
  emptyImage: {
    width: 200,
    height: 200,
    resizeMode: 'contain',
  },
  emptyText: {
    justifyContent: 'center',
    fontSize: 14,
    color: '#999',
    marginTop: 10,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 20,
    padding: 20,
  },
  clearButton: {
    borderWidth: 1,
    borderColor: '#2e749a',
    backgroundColor: '#2e749a',
    borderRadius: 6,
    paddingHorizontal: 12,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '600',
  },
});


