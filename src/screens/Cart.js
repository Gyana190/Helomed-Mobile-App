import React, { useState, useRef, useEffect, useCallback } from 'react';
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
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BASE_URL, { S3_BASE_URL } from '../constant/Url';
import { useFocusEffect } from '@react-navigation/native';
import { launchImageLibrary } from 'react-native-image-picker';
import { requestGalleryPermission } from '../components/Permission';
import AppToast from '../components/AppTost';
const { height } = Dimensions.get('window');

const Cart = ({ navigation }) => {
  const [showBill, setShowBill] = useState(false);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const [cartItems, setCartItems] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [cartSummary, setCartSummary] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [requiresPrescription, setRequiresPrescription] = useState(false);
  const [isPrescriptionUploaded, setIsPrescriptionUploaded] = useState(false);
  const [hasOfflineStoreItem, setHasOfflineStoreItem] = useState(false);
  const [toast, setToast] = useState({
    visible: false,
    type: 'warning',
    title: '',
    message: '',
  });
  const isDisabled =
    (requiresPrescription && !isPrescriptionUploaded) ||
    !selectedAddress ||
    hasOfflineStoreItem;
  const [prescriptionUrl, setPrescriptionUrl] = useState(null);

  const showToast = (type, title, message) => {
    setToast({
      visible: true,
      type,
      title,
      message,
    });
  };

  const hasOfflineRetailer = (itemsByRetailer = {}) => {
    const groups = Object.values(itemsByRetailer);

    return groups.some(group => {
      if (Array.isArray(group)) {
        return group.some(item => item?.retailer?.is_online === false);
      }

      if (!group || typeof group !== 'object') return false;

      if (group?.retailer?.is_online === false) return true;

      if (Array.isArray(group?.items)) {
        return group.items.some(item => item?.retailer?.is_online === false);
      }

      return false;
    });
  };

  const getImageUrl = (input) => {
    if (!input) return null;

    const normalize = (value) => {
      if (!value) return null;
      if (typeof value === 'string') return value;
      if (Array.isArray(value)) {
        for (const entry of value) {
          const normalized = normalize(entry);
          if (normalized) return normalized;
        }
        return null;
      }
      if (typeof value === 'object') {
        if (typeof value.uri === 'string') return value.uri;
        if (typeof value.url === 'string') return value.url;
        if (typeof value.path === 'string') return value.path;
        if (typeof value.image === 'string') return value.image;
      }
      return null;
    };

    const rawPath = normalize(input);
    if (!rawPath) return null;

    const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(rawPath);
    return hasScheme ? rawPath : `${S3_BASE_URL}${rawPath}`;
  };


  /* ================= FETCH CART ================= */
  const fetchCart = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');

      const response = await axios.get(
        `${BASE_URL}user-cart/cart`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      console.log('Cart Response:', response);
      const itemsByRetailer = response.data?.data?.items_by_retailer || {};
      setHasOfflineStoreItem(hasOfflineRetailer(itemsByRetailer));

      const flatItems = Object.values(itemsByRetailer)
        .flat()
        .map(item => ({
          id: String(item.id),
          name: item.product?.product_name || '',
          weight: item.product?.pack_size || '',
          price: item.price || 0,
          mrp: item.product?.mrp || 0,
          save:
            (item.product?.mrp || 0) - (item.price || 0),
          quantity: item.quantity || 1,
          image: getImageUrl(item.product?.product_image)
            ? { uri: getImageUrl(item.product?.product_image) }
            : require('../assets/noimage.png'),
        }));

      setCartItems(flatItems);
    } catch (error) {
      console.log('Cart Fetch Error:', error.response?.data || error.message);
    } finally {
      setLoading(false);  // 👈 stop loading
    }
  };

  /* ================= UPDATE QUANTITY ================= */
  const updateQuantity = async (id, type) => {
    try {
      setUpdatingId(id);

      const token = await AsyncStorage.getItem('token');

      const response = await axios.put(
        `${BASE_URL}user-cart/cart/item/${id}/${type === 'inc' ? 'increment' : 'decrement'}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const updatedItem = response.data.data;

      setCartItems(prev =>
        prev.map(item =>
          item.id === updatedItem.cart_item_id.toString()
            ? { ...item, quantity: updatedItem.quantity }
            : item
        )
      );

      await fetchSummary();
    } catch (error) {
      console.log(
        'Quantity Update Error:',
        error.response?.data || error.message
      );
    } finally {
      setUpdatingId(null);
    }
  };


  const fetchSummary = async () => {
    try {
      setSummaryLoading(true);

      const token = await AsyncStorage.getItem('token');
      // Get manually selected address
      const storedAddress = await AsyncStorage.getItem('selected_address');
      const parsedAddress = storedAddress ? JSON.parse(storedAddress) : null;

      const response = await axios.get(
        `${BASE_URL}order/checkout/summary`,
        {
          headers: { Authorization: `Bearer ${token}` },
          params: parsedAddress?.id
            ? { address_id: parsedAddress.id }
            : {},
        }
      );

      const data = response.data?.data;
      console.log("Checkout Summary Response:", response.data);

      /* ================= ADDRESS ================= */

      const finalAddress = parsedAddress || data?.address || null;
      setSelectedAddress(finalAddress);

      /* ================= CART ITEMS ================= */

      const itemsByRetailer = data?.cart?.items_by_retailer || {};
      setHasOfflineStoreItem(hasOfflineRetailer(itemsByRetailer));
      const requiresRx = data?.cart?.requires_prescription || false;
      setRequiresPrescription(requiresRx);

      const flatItems = Object.values(itemsByRetailer)
        .flatMap(retailerBlock =>
          (retailerBlock.items || []).map(item => ({
            id: String(item.id),
            name: item.product?.product_name || '',
            weight: item.product?.pack_size || '',
            price: item.price || 0,
            mrp: item.product?.mrp || 0,
            save: (item.product?.mrp || 0) - (item.price || 0),
            quantity: item.quantity || 1,
            retailerId: item.product?.retailer_id || null,
            image: getImageUrl(item.product?.product_image)
              ? { uri: getImageUrl(item.product?.product_image) }
              : require('../assets/noimage.png'),
          }))
        );

      /* ================= TOTALS ================= */

      const totals = data?.totals;
      const paymentModes = data?.payment_modes;

      const codMode = paymentModes?.find(mode => mode.mode === 1);
      const codMethod = codMode?.methods?.find(method => method.method === 1);

      setCartSummary({
        subtotal: totals?.subtotal || 0,
        totalMRP: totals?.total_mrp || 0,
        taxesAndFee: totals?.taxes_and_fee || 0,
        deliveryFee: totals?.total_delivery_fee || 0,
        discount: totals?.discount || 0,
        cashHandlingFee: codMethod?.cash_handling_fee || 0,
        grandTotal: totals?.total_amount || 0,
        estimatedPayable: totals?.estimated_payable || 0,
      });

    } catch (error) {
      const responseMessage = error.response?.data?.message;
      const fallbackMessage =
        responseMessage ||
        error.response?.data?.error ||
        error.message ||
        'Unknown checkout summary error';

      if (responseMessage === "Address not found or inactive") {
        setSelectedAddress(null);   // 👈 IMPORTANT
        setCartSummary(null);
      }

      console.log('Checkout Summary Error:', fallbackMessage);

      if (error.response?.data) {
        console.log('Checkout Summary Error Response:', error.response.data);
      }
    } finally {
      setSummaryLoading(false);
    }
  };


  useFocusEffect(
    useCallback(() => {
      fetchCart();
      fetchSummary();
    }, [])
  );

  useEffect(() => {
    if (hasOfflineStoreItem) {
      showToast('warning', 'Store Closed', 'One of your product stores is closed');
    }
  }, [hasOfflineStoreItem]);


  const handleUploadPrescription = async () => {
    const hasPermission = await requestGalleryPermission();

    if (!hasPermission) {
      alert("Permission denied");
      return;
    }
    try {
      const token = await AsyncStorage.getItem('token');

      // Open gallery
      launchImageLibrary(
        {
          mediaType: 'photo',
          quality: 0.7,
        },
        async (response) => {
          if (response.didCancel) return;
          if (response.errorCode) {
            console.log('ImagePicker Error:', response.errorMessage);
            return;
          }

          const image = response.assets[0];

          const formData = new FormData();

          formData.append('prescription', {
            uri: image.uri,
            type: image.type,
            name: image.fileName || 'prescription.jpg',
          });

          console.log('Uploading...');

          const res = await axios.post(
            `${BASE_URL}order/upload-prescription`,
            formData,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'multipart/form-data',
              },
            }
          );

          console.log('Upload Response:', res.data);

          if (res.data?.success) {
            // ✅ mark uploaded (MOST IMPORTANT)
            setIsPrescriptionUploaded(true);

            const filePath = res.data?.data?.prescription;
            setPrescriptionUrl(filePath);

            console.log("Final Prescription URL:", fullUrl);
          }
        }
      );
    } catch (error) {
      console.log(
        'Upload Error:',
        error.response?.data || error.message
      );
    }
  };

  /* ================= REMOVE ITEM ================= */
  const removeItem = async (id) => {
    try {
      const token = await AsyncStorage.getItem('token');
      setCartItems(prev => prev.filter(item => item.id !== id));

      await axios.delete(
        `${BASE_URL}user-cart/cart/item/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      await fetchSummary();


    } catch (error) {
      console.log('Remove Error:', error.response?.data || error.message);
    }
  };

  /* ================= BILL ANIMATION ================= */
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

  if (loading) {
    return (
      <>
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color="#1f6fae" />
        </View>
        <AppToast
          visible={toast.visible}
          type={toast.type}
          title={toast.title}
          message={toast.message}
          onHide={() => setToast(prev => ({ ...prev, visible: false }))}
        />
      </>
    );
  }

  /* ================= EMPTY STATE ================= */
  if (cartItems.length === 0) {
    return (
      <>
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
        <AppToast
          visible={toast.visible}
          type={toast.type}
          title={toast.title}
          message={toast.message}
          onHide={() => setToast(prev => ({ ...prev, visible: false }))}
        />
      </>
    );
  }

  /* ================= RENDER ITEM ================= */
  const renderItem = ({ item }) => (
    <View style={styles.itemRow}>
      <Image source={item.image} style={styles.productImg} />
      <View style={styles.itemInfo}>
        <View style={styles.rowBetween}>
          <Text style={styles.itemName} numberOfLines={2}>
            {item.name}
          </Text>
          <TouchableOpacity onPress={() => removeItem(item.id)}>
            <Image
              source={require('../assets/deletecart.png')}
              style={styles.deleteIcon} resizeMode='contain'
            />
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
              <Text style={styles.saveText}>
                You Save ₹ {(item.save * item.quantity).toFixed(2)}
              </Text>
            </View>
          </View>

          <View style={styles.qtyBox}>
            <TouchableOpacity
              disabled={updatingId === item.id || item.quantity <= 1}
              onPress={() => updateQuantity(item.id, 'dec')}
            >
              <Text style={styles.qtyBtn}>−</Text>
            </TouchableOpacity>
            <Text style={styles.qty}>{item.quantity}</Text>

            <TouchableOpacity
              disabled={updatingId === item.id}
              onPress={() => updateQuantity(item.id, 'inc')}
            >
              <Text style={styles.qtyBtn}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ flex: 1, backgroundColor: '#fff' }}>

        {/* SCROLLABLE CONTENT */}
        <ScrollView
          contentContainerStyle={{ paddingBottom: 200 }}
          showsVerticalScrollIndicator={false}
        >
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

          <View style={{ padding: 16 }}>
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

            {requiresPrescription && (
              <View style={styles.uploadCard}>
                <View style={styles.uploadLeft}>
                  <Image source={require('../assets/rx.png')} style={styles.rxIcon} />
                  <View>
                    <Text style={styles.uploadTitle}>Upload your prescription</Text>
                    <Text style={styles.uploadSub}>to place your order</Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={[
                    styles.uploadBtn,
                    isPrescriptionUploaded && { borderColor: '#2e7d32' }
                  ]}
                  onPress={handleUploadPrescription}
                >
                  <Image
                    source={require('../assets/upload.png')}
                    style={[
                      styles.uploadIcon,
                      isPrescriptionUploaded && { tintColor: '#2e7d32' }
                    ]}
                  />

                  <Text
                    style={[
                      styles.uploadBtnText,
                      isPrescriptionUploaded && { color: '#2e7d32' }
                    ]}
                  >
                    {isPrescriptionUploaded ? 'Uploaded' : 'Upload'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {selectedAddress ? (
            <View style={styles.selectedAddressCard}>
              <View style={{ flex: 1 }}>

                <View style={styles.addressHeaderRow}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={styles.deliverTag}>
                      <Text style={styles.deliverTagText}>Deliver to</Text>
                    </View>

                    <Text style={styles.addressType}>
                      {selectedAddress.address_type}
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() =>
                      navigation.navigate('manage_adress', {
                        selectionMode: true,
                      })
                    }
                  >
                    <Text style={styles.changeText}>Change</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.addressText}>
                  {selectedAddress.full_address}
                </Text>

                {/* ✅ SAFE LANDMARK CHECK */}
                {selectedAddress?.landmark ? (
                  <Text style={styles.addressText}>
                    Landmark: {selectedAddress.landmark}
                  </Text>
                ) : null}

              </View>
            </View>
          ) : (
            <View style={styles.noAddressCard}>
              <Text style={styles.noAddressText}>
                No delivery address found
              </Text>

              <TouchableOpacity
                style={styles.addAddressBtn}
                onPress={() =>
                  navigation.navigate('manage_adress', {
                    selectionMode: true,
                  })
                }
              >
                <Text style={styles.addAddressText}>Add Address</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>

        {/* FIXED BOTTOM BAR (NOW OUTSIDE SCROLL) */}
        <View style={styles.bottomBar}>

          {/* LEFT SIDE */}
          <View style={{ justifyContent: 'center' }}>
            <Text style={styles.total}>Total Amount</Text>
            <Text style={[styles.total, { marginTop: 2 }]}>
              ₹{cartSummary?.grandTotal || 0}
            </Text>

            <TouchableOpacity onPress={() => setShowBill(!showBill)}>
              <Text style={styles.viewBill}>View Bill</Text>
            </TouchableOpacity>
          </View>

          {/* RIGHT SIDE BUTTON */}


          <TouchableOpacity
            style={[
              styles.deliveryBtn,
              isDisabled && { backgroundColor: '#ccc' }
            ]}
            disabled={isDisabled}
            onPress={() => {
              console.log("Sending prescriptionUrl:", prescriptionUrl);
              navigation.navigate('payment_method', {
                selectedAddress: selectedAddress,
                cartSummary: cartSummary,
                isPrescriptionUploaded: isPrescriptionUploaded, // 👈 ADD THIS
                requiresPrescription: requiresPrescription,
                prescriptionUrl: prescriptionUrl || "",
              });
            }}
          >
            <Text style={styles.deliveryText}>
              Select Payment Method
            </Text>
          </TouchableOpacity>

        </View>

        {/* BILL SHEET (OUTSIDE SCROLL) */}
        <Animated.View
          style={[styles.billSheet, { transform: [{ translateY }] }]}
        >
          <View style={styles.billHeader}>
            <Text style={styles.billTitle}>Payment Details</Text>
            <TouchableOpacity onPress={() => setShowBill(false)}>
              <Image
                source={require('../assets/close.png')}
                style={styles.billClose}
              />
            </TouchableOpacity>
          </View>
          {/* ALWAYS SHOW BILL */}
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Item Total</Text>
            <Text style={styles.billValue}>
              ₹ {cartSummary?.subtotal || 0}
            </Text>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Total MRP</Text>
            <Text style={styles.billValue}>
              ₹ {cartSummary?.totalMRP || 0}
            </Text>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Delivery Charges</Text>
            <Text style={styles.billValue}>
              ₹ {cartSummary?.deliveryFee || 0}
            </Text>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Taxes & Fee</Text>
            <Text style={styles.billValue}>
              ₹ {(cartSummary?.taxesAndFee || 0).toFixed(2)}
            </Text>
          </View>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Discount</Text>
            <Text style={[styles.billValue, { color: '#2e7d32' }]}>
              - ₹ {cartSummary?.discount || 0}
            </Text>
          </View>

          {/* ✅ ONLY THIS PART CONDITIONAL */}
          {requiresPrescription && (
            <>
              <View style={styles.billRow}>
                <Text style={[styles.billLabel, { color: '#d32f2f' }]}>
                  Prescription Required
                </Text>
                <Text style={[styles.billValue, { color: '#d32f2f' }]}>
                  Yes
                </Text>
              </View>

              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Prescription Status</Text>
                <Text
                  style={[
                    styles.billValue,
                    { color: isPrescriptionUploaded ? '#2e7d32' : '#d32f2f' }
                  ]}
                >
                  {isPrescriptionUploaded ? 'Uploaded' : 'Not Uploaded'}
                </Text>
              </View>

              <View style={styles.divider} />
            </>
          )}

          <View style={styles.billRow}>
            <Text style={[styles.billLabel, { fontWeight: 'bold' }]}>
              Total Amount
            </Text>
            <Text style={[styles.billValue, { fontWeight: 'bold' }]}>
              ₹ {cartSummary?.grandTotal || 0}
            </Text>
          </View>
          <View style={styles.divider} />

          {/* Estimated Payable */}
          <View style={styles.billRow}>
            <Text style={[styles.billLabel, { fontWeight: 'bold' }]}>
              Estimated Payable
            </Text>
            <Text style={[styles.billValue, { fontWeight: 'bold' }]}>
              ₹ {cartSummary?.estimatedPayable || 0}
            </Text>
          </View>
        </Animated.View>
      </View >
      </SafeAreaView >
      <AppToast
        visible={toast.visible}
        type={toast.type}
        title={toast.title}
        message={toast.message}
        onHide={() => setToast(prev => ({ ...prev, visible: false }))}
      />
    </>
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
    marginTop: 10,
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
  deleteIcon: { width: 18, height: 18, },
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
    alignItems: 'center',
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
  selectedAddressCard: {
    margin: 1,
    padding: 12,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  deliverTag: {
    backgroundColor: '#2c7da0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginRight: 6,
  },
  deliverTagText: {
    color: '#fff',
    fontSize: 10,
  },
  addressType: {
    fontWeight: 'bold',
  },
  addressText: {
    fontSize: 12,
    color: '#555',
    marginTop: 4,
  },
  phoneText: {
    fontSize: 12,
    color: '#555',
    marginTop: 2,
  },
  changeText: {
    color: '#2563eb',
    fontWeight: '300',
    textDecorationLine: 'underline',
  },
  addressHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  noAddressCard: {
    margin: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    alignItems: 'center',
  },

  noAddressText: {
    fontSize: 14,
    color: '#f50909',
    marginBottom: 10,
  },

  addAddressBtn: {
    backgroundColor: '#1f6fae',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },

  addAddressText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
