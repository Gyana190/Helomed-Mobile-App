import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { height } = Dimensions.get('window');

const CART_ITEMS = [
  {
    id: '1',
    name: 'Nestle Cerelac (Wheat)',
    weight: '500 gm',
    price: 1020,
    mrp: 1080,
    save: 60,
    image: require('../assets/cerelac.png'),
  },
  {
    id: '2',
    name: 'Nestle Cerelac (Ragi Apple)',
    weight: '01 kg',
    price: 2000,
    mrp: 2030,
    save: 30,
    image: require('../assets/p1.png'),
  },
  {
    id: '3',
    name: 'Dettol Handwash',
    weight: '200 ml',
    price: 200,
    mrp: 254,
    save: 54,
    image: require('../assets/p3.png'),
  },
];

const Cart = ({ navigation }) => {
  const [showBill, setShowBill] = useState(false);
  const slideAnim = useRef(new Animated.Value(0)).current;
const [cartItems, setCartItems] = useState([]);

  /* ✅ SYNC STATIC DATA ON MOUNT */
  useEffect(() => {
    setCartItems(CART_ITEMS);
  }, []);

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: showBill ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [showBill]);

  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [height, 0],
  });

  if (cartItems.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Image
          source={require('../assets/emptycart.png')}
          style={styles.emptyImage}
          resizeMode="contain"
        />

        <Text style={styles.emptyTitle}>Your cart looks empty</Text>
        <Text style={styles.emptySubtitle}>
          Add item to your cart to proceed
        </Text>

        <TouchableOpacity
          style={styles.shopBtn}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.shopBtnText}>Add Items</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderItem = ({ item }) => (
    <View style={styles.itemRow}>
      <Image source={item.image} style={styles.productImg} />

      <View style={styles.itemInfo}>
        <View style={styles.rowBetween}>
          <Text style={styles.itemName} numberOfLines={2}>
            {item.name}
          </Text>
          <TouchableOpacity>
            <Text style={styles.close}>×</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.weight}>{item.weight}</Text>

        <View style={styles.rowBetweenAlignEnd}>
          <View>
            <View style={styles.priceRow}>
              <Text style={styles.price}>₹ {item.price}</Text>
              <Text style={styles.mrp}>₹ {item.mrp}</Text>
            </View>

            <View style={styles.saveBox}>
              <Text style={styles.saveText}>You Save ₹ {item.save}</Text>
            </View>
          </View>

          <View style={styles.qtyBox}>
            <Text style={styles.qtyBtn}>−</Text>
            <Text style={styles.qty}>1</Text>
            <Text style={styles.qtyBtn}>+</Text>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={{flex:1}}>
    <ScrollView style={{ flex: 1, backgroundColor: '#fff' }}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image
            source={require('../assets/back.png')}
            style={styles.backIcon}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Cart</Text>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 200 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Order Items ({cartItems.length})
          </Text>

          <FlatList
            data={cartItems}
            keyExtractor={item => item.id}
            renderItem={renderItem}
            scrollEnabled={false}
          />
        </View>

        <TouchableOpacity style={styles.addMore}>
          <Text style={styles.addMoreText}>Add more medicines</Text>
          <Image source={require('../assets/plus.png')} style={styles.plus} />
        </TouchableOpacity>

        <View style={styles.uploadCard}>
          <View style={styles.uploadLeft}>
            <Image source={require('../assets/rx.png')} style={styles.rxIcon} />
            <View>
              <Text style={styles.uploadTitle}>Upload your prescription</Text>
              <Text style={styles.uploadSub}>to place your order</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.uploadBtn}>
            <Image
              source={require('../assets/upload.png')}
              style={styles.uploadIcon}
            />
            <Text style={styles.uploadBtnText}>Upload</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* FIXED BOTTOM BAR */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.total}>₹ 3220.00</Text>
          <TouchableOpacity onPress={() => setShowBill(!showBill)}>
            <Text style={styles.viewBill}>View Bill</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.deliveryBtn}>
          <Text style={styles.deliveryText}>Add delivery details</Text>
        </TouchableOpacity>
      </View>

      {/* OVERLAY */}
      {showBill && (
        <Animated.View style={[styles.overlay, { opacity: slideAnim }]} />
      )}

      {/* SLIDING BILL */}
      <Animated.View style={[styles.billSheet,{transform: [{ translateY }],},]}>
        <View style={styles.billHeader}>
          <Text style={styles.billTitle}>Payment Details</Text>
          <TouchableOpacity onPress={() => setShowBill(false)}>
            <Image
              source={require('../assets/close.png')}
              style={styles.billClose}
            />
          </TouchableOpacity>
        </View>
        <View style={styles.billRow}>
          <Text style={styles.billLabel}>Item total</Text>
          <Text style={styles.billValue}>₹ 3220</Text>
        </View>
        <View style={styles.billRow}>
          <Text style={styles.billLabel}>MRP</Text>
          <Text style={styles.billValue}>₹ 3500</Text>
        </View>
        <View style={styles.billRow}>
          <Text style={styles.billLabel}>Delivery charges</Text>
          <Text style={styles.billValue}>₹ 0</Text>
        </View>
        <View style={styles.billRow}>
          <Text style={styles.billLabel}>Taxes and Fee</Text>
          <Text style={styles.billValue}>₹ 0</Text>
        </View>
        <View style={styles.billRow}>
          <Text style={styles.billLabel}>Discount (15%)</Text>
          <Text style={[styles.billValue, { color: '#2e7d32' }]}>- ₹ 525</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.billRow}>
          <Text style={[styles.billLabel, { fontWeight: 'bold' }]}>
            Total Amount
          </Text>
          <Text style={[styles.billValue, { fontWeight: 'bold' }]}>₹ 3220</Text>
        </View>
        <Text style={styles.estimated}>Estimated Payable: ₹ 710</Text>
      </Animated.View>
    </ScrollView>
    </SafeAreaView>
  );
};

export default Cart;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backIcon: { width: 20, height: 20 },
  headerTitle: { fontSize: 16, fontWeight: 'bold', marginLeft: 16 },

  card: {
    marginTop: 40,
    borderWidth: 1,
    borderColor: '#dbeafe',
    borderRadius: 12,
    padding: 12,
  },
  sectionTitle: { fontWeight: 'bold', marginBottom: 8 },

  itemRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f1f1',
  },
  productImg: { width: 60, height: 60, resizeMode: 'contain' },
  itemInfo: { flex: 1, marginLeft: 10 },
  itemName: { fontWeight: '600' },
  close: { fontSize: 18, color: '#999' },
  weight: { fontSize: 12, color: '#777', marginVertical: 4 },

  priceRow: { flexDirection: 'row' },
  price: { fontWeight: 'bold', marginRight: 6 },
  mrp: { textDecorationLine: 'line-through', color: '#aaa', fontSize: 12 },

  saveBox: {
    backgroundColor: '#e8f5e9',
    paddingHorizontal: 6,
    borderRadius: 4,
    marginTop: 4,
  },
  saveText: { color: '#2e7d32', fontSize: 11 },

  qtyBox: {
    flexDirection: 'row',
    backgroundColor: '#1f6fae',
    borderRadius: 8,
    padding: 6,
  },
  qtyBtn: { color: '#fff', width: 20, textAlign: 'center' },
  qty: { color: '#fff', fontWeight: 'bold' },

  rowBetween: { flexDirection: 'row', justifyContent: 'space-between' },
  rowBetweenAlignEnd: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },

  addMore: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  addMoreText: { color: '#2563eb', fontWeight: '600' },
  plus: { width: 24, height: 24 },

  uploadCard: {
    backgroundColor: '#C9DBEE',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 14,
    padding: 15,
    marginTop: 20,
  },
  uploadLeft: { flexDirection: 'row', alignItems: 'center' },
  rxIcon: { width: 24, height: 24, marginRight: 10 },
  uploadTitle: { fontSize: 13, fontWeight: '600' },
  uploadSub: { fontSize: 12, color: '#777' },

  uploadBtn: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#1f6fae',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: 'center',
  },
  uploadIcon: { width: 16, height: 16, tintColor: '#1f6fae' },
  uploadBtnText: {
    color: '#1f6fae',
    fontWeight: '600',
    marginLeft: 6,
  },
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#1f6fae',
  },
  total: { fontWeight: 'bold', fontSize: 16 },
  viewBill: { fontSize: 12, color: '#2563eb', marginTop: 4 },

  deliveryBtn: {
    backgroundColor: '#1f6fae',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  deliveryText: { color: '#fff', fontWeight: 'bold' },

  overlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },

  billSheet: {
    position: 'absolute',
    bottom: 2,
    left: 0,
    right: 0,
    backgroundColor: '#dce3eb',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    zIndex: 20,
  },

  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 3,
  },
  billLabel: { fontSize: 12, color: '#555' },
  billValue: { fontSize: 12, fontWeight: '600' },
  divider: { height: 1, backgroundColor: '#ddd', marginVertical: 6 },
  estimated: { fontWeight: 'bold', color: '#1f6fae', marginTop: 6 },

  billHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  billTitle: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  billClose: {
    height: 35,
    width: 30,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20,
  },
  emptyImage: {
    width: 150,
    height: 150,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#777',
    marginBottom: 20,
  },
  shopBtn: {
    backgroundColor: '#1f6fae',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  shopBtnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
