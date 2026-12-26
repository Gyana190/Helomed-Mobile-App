import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  Linking,
} from 'react-native';
import React from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import { S3_BASE_URL } from '../constant/Url';
const IMAGE_BASE_URL = S3_BASE_URL;

/* ================= ORDER STATUS ================= */
const ORDER_STATUS = {
  PLACED: 1,
  ACCEPTED: 2,
  REJECTED: 3,
  PREPARING: 4,
  READY_FOR_PICKUP: 5,
  OUT_FOR_DELIVERY: 6,
  DELIVERED: 7,
  CANCELLED: 8,
};

const getStatusText = (status) => {
  switch (status) {
    case ORDER_STATUS.PLACED:
      return 'Placed';
    case ORDER_STATUS.ACCEPTED:
      return 'Accepted';
    case ORDER_STATUS.PREPARING:
      return 'Preparing';
    case ORDER_STATUS.READY_FOR_PICKUP:
      return 'Ready for Pickup';
    case ORDER_STATUS.OUT_FOR_DELIVERY:
      return 'Out for Delivery';
    case ORDER_STATUS.DELIVERED:
      return 'Delivered';
    case ORDER_STATUS.CANCELLED:
      return 'Cancelled';
    case ORDER_STATUS.REJECTED:
      return 'Rejected';
    default:
      return 'Unknown';
  }
};

/* ================= ORDER ITEM CARD ================= */
const Recentorder = ({ item }) => {
  const save = (item?.mrp - item?.price) * item?.quantity;

  return (
    <View style={styles.orderItemCard}>
      <Image
        source={
          item?.product_image
            ? {
              uri: item.product_image.startsWith("http")
                ? item.product_image
                : IMAGE_BASE_URL + item.product_image,
            }
            : require('../assets/noimage.png')
        }
        style={styles.orderItemImage}
      />

      <View style={styles.orderItemInfo}>
        <Text style={styles.orderItemName} numberOfLines={2}>
          {item?.product_name}
        </Text>

        <View style={styles.priceRow}>
          <Text style={styles.orderPrice}>
            ₹ {(item?.price * item?.quantity)?.toFixed(2)}
          </Text>

          <Text style={styles.orderMrp}>
            ₹ {(item?.mrp * item?.quantity)?.toFixed(2)}
          </Text>
        </View>

        <Text style={styles.saveText}>
          You Save ₹ {save?.toFixed(2)}
        </Text>
      </View>

      <Text style={styles.qtyText}>
        Qty : x {item?.quantity}
      </Text>
    </View>
  );
};

/* ================= MAIN SCREEN ================= */
const OrderDetails = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const order = route.params?.order;
  const updateOrderStatus = route.params?.updateOrderStatus;
  const orderItems = order?.items || [];

  const retailer = order?.retailer || {};

  console.log("order details screen order:", order);
  console.log("order details screen retailer:", retailer);

  // Allow cancellation only while order is still in placed/requesting state.
  const canCancel = order?.order_status === ORDER_STATUS.PLACED;

  const handleCall = async () => {
    const rawNumber =
      retailer?.phone 
    if (!rawNumber) {
      Alert.alert('Phone Number Missing', 'No phone number is available for this store.');
      return;
    }

    const phoneNumber = String(rawNumber).trim().replace(/[^\d+]/g, '');
    const telUrl = `tel:${phoneNumber}`;

    try {
      const supported = await Linking.canOpenURL(telUrl);

      if (!supported) {
        Alert.alert('Unable to Call', 'This device cannot open the phone dialer.');
        return;
      }

      await Linking.openURL(telUrl);
    } catch (error) {
      Alert.alert('Call Failed', 'Could not start the phone call. Please try again.');
    }
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes',
          onPress: () => {
            console.log('Cancel Order ID:', order?.id);
            // ✅ CHANGE: Update status via updateOrderStatus if available
            if (updateOrderStatus) {
              updateOrderStatus(order.id, ORDER_STATUS.CANCELLED);
            }
            navigation.goBack();
          },
        },
      ]
    );
  };


  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#fff' }}>

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image
            source={require('../assets/back.png')}
            style={styles.backIcon}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Details</Text>
      </View>

      {/* ORDER ITEMS */}
      <View style={styles.orderItemsWrapper}>
        <Text style={styles.sectionTitle}>
          Order Items ({orderItems.length})
        </Text>

        {orderItems.map((item) => (
          <Recentorder key={item.id} item={item} />
        ))}
      </View>

      {/* ABOUT PHARMACY STORE */}
      <View style={styles.vendorWrapper}>
        <Text style={styles.vendorTitle}>About Pharmacy store</Text>

        <View style={styles.vendorCard}>

          <View style={styles.vendorTop}>

            <View style={styles.vendorAvatar}>
              <Image
                source={require('../assets/user.png')}
                style={{ width: 28, height: 28, tintColor: '#fff' }}
              />
            </View>

            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={styles.vendorName}>  {retailer?.shop_name || 'Vendor'}</Text>

              <View style={styles.vendorRow}>
                <Image
                  source={require('../assets/email.png')}
                  style={styles.vendorIcon}
                />
                <Text style={styles.vendorText}> {retailer?.email || 'No email'}</Text>
              </View>

              <View style={styles.vendorRow}>
                <Image
                  source={require('../assets/location.png')}
                  style={styles.vendorIcon}
                />
                <Text style={styles.vendorText}>
                  {retailer?.full_address || 'No address'}
                </Text>
              </View>
            </View>

          </View>

          <TouchableOpacity style={styles.callButton} onPress={handleCall}>
            <Image
              source={require('../assets/Calling.png')}   // your call image
              style={styles.callIcon}
            />
            <Text style={styles.callText}>Call</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* PAYMENT DETAILS */}
      <View style={styles.paymentWrapper}>
        <Text style={styles.paymentTitle}>Payment Details</Text>

        <View style={styles.paymentCard}>

          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Order ID</Text>
            <Text style={styles.paymentLink}>
              #{order?.order_number}
            </Text>
          </View>

          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Order Status</Text>
            <Text style={styles.paymentValue}>
              {getStatusText(order?.order_status)}
            </Text>
          </View>

          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Payment Method</Text>
            <Text style={styles.paymentValue}>
              {order?.payment_method === 1 ? 'Online' : 'Cash on Delivery'}
            </Text>
          </View>

          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Payment Status</Text>
            <Text
              style={
                order?.payment_status === 1
                  ? styles.paymentPending
                  : styles.paymentGreen
              }
            >
              {order?.payment_status === 1 ? 'Pending' : 'Paid'}
            </Text>
          </View>

          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Subtotal</Text>
            <Text style={styles.paymentValue}>
              ₹ {order?.subtotal}
            </Text>
          </View>

          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Taxes & Fees</Text>
            <Text style={styles.paymentValue}>
              ₹ {order?.taxes_and_fee}
            </Text>
          </View>

          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Delivery Fee</Text>
            <Text style={styles.paymentValue}>
              ₹ {order?.delivery_fee}
            </Text>
          </View>

          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Cash Handling Fee</Text>
            <Text style={styles.paymentValue}>
              ₹ {order?.cash_handling_fee}
            </Text>
          </View>

          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Discount</Text>
            <Text style={styles.paymentRed}>
              - ₹ {order?.discount_amount}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.paymentRow}>
            <Text style={styles.paymentTotalLabel}>Total Amount</Text>
            <Text style={styles.paymentTotal}>
              ₹ {order?.total_amount}
            </Text>
          </View>
        </View>

        {canCancel && (
          <View style={styles.paymentButtonRow}>
            <TouchableOpacity
              style={styles.cancelBtnFull}
              onPress={handleCancel}
            >
              <Text style={styles.cancelText}>Cancel Order</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

export default OrderDetails;


/* ================= STYLES ================= */
const styles = StyleSheet.create({
  header: {
    marginTop: 30,
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backIcon: { width: 20, height: 20 },
  headerTitle: { fontSize: 16, fontWeight: 'bold', marginLeft: 16 },

  orderItemsWrapper: {
    borderWidth: 1,
    borderColor: '#9ecbff',
    borderRadius: 10,
    padding: 12,
    marginTop: 30,
    backgroundColor: '#f9fcff',
    margin: 10,
  },

  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 10,
    color: '#000',
  },

  orderItemCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    alignItems: 'center',
    elevation: 1,
  },

  orderItemImage: {
    width: 45,
    height: 55,
    resizeMode: 'contain',
    marginRight: 10,
  },

  orderItemInfo: { flex: 1 },

  orderItemName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#000',
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  orderPrice: {
    fontSize: 12,
    fontWeight: '700',
    color: '#000',
    marginRight: 6,
  },

  orderMrp: {
    fontSize: 10,
    color: '#aaa',
    textDecorationLine: 'line-through',
  },

  saveText: {
    fontSize: 10,
    color: '#2e7d32',
    marginTop: 2,
  },

  qtyText: {
    fontSize: 10,
    color: '#777',
  },

  paymentWrapper: { margin: 16 },

  paymentTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
    color: '#000',
  },

  paymentCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    elevation: 2,
  },

  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },

  paymentLabel: { fontSize: 12, color: '#777' },

  paymentValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#000',
  },

  paymentLink: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1e88e5',
  },

  paymentPending: {
    fontSize: 12,
    fontWeight: '600',
    color: '#f9a825',
  },

  paymentGreen: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2e7d32',
  },

  paymentRed: {
    fontSize: 12,
    fontWeight: '600',
    color: '#d32f2f',
  },

  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 10,
  },

  paymentTotalLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#000',
  },

  paymentTotal: {
    fontSize: 14,
    fontWeight: '700',
    color: '#000',
  },

  paymentButtonRow: {
    marginTop: 16,
  },

  cancelBtnFull: {
    width: '100%',
    height: 44,
    borderRadius: 8,
    backgroundColor: '#2F6F8F',   // blue color like screenshot
    alignItems: 'center',
    justifyContent: 'center',
  },

  cancelText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
    textTransform: 'lowercase', // to show "cancel order" like screenshot
  },

  vendorWrapper: {
    marginHorizontal: 16,
    marginTop: 10,
  },

  vendorTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },

  vendorCard: {
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    padding: 14,
  },

  vendorTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  vendorAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#2F6F8F',
    alignItems: 'center',
    justifyContent: 'center',
  },

  vendorName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },

  vendorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },

  vendorIcon: {
    width: 14,
    height: 14,
    marginRight: 6,
    tintColor: '#2F6F8F',
  },

  vendorText: {
    fontSize: 12,
    color: '#555',
  },

  callButton: {
    marginTop: 12,
    backgroundColor: '#2F6F8F',
    height: 40,
    borderRadius: 6,
    flexDirection: 'row',   // ⭐ important
    alignItems: 'center',
    justifyContent: 'center',
  },

  callText: {
    color: '#fff',
    fontWeight: '600',
  },
  callIcon: {
    width: 16,
    height: 16,
    tintColor: '#fff',
    marginRight: 6,
  },
});