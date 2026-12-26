import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import BASE_URL, { S3_BASE_URL } from '../constant/Url';

const IMAGE_BASE_URL = S3_BASE_URL;
const DEFAULT_IMAGE = require('../assets/noimage.png');

const ViewProductbyStore = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const selectedProduct = route.params?.product || {};
  const masterProductId =
    route.params?.masterProductId ||
    selectedProduct?.id ||
    selectedProduct?.master_product_id ||
    selectedProduct?.product_id;

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [wishlistItems, setWishlistItems] = useState({});
  const [cartItems, setCartItems] = useState({});
  const [wishlistLoadingId, setWishlistLoadingId] = useState(null);
  const [cartLoadingId, setCartLoadingId] = useState(null);

  const headerTitle = useMemo(() => {
    return selectedProduct?.product_name || selectedProduct?.name || 'View Product by Store';
  }, [selectedProduct]);

  const getImageSource = (item) => {
    const rawImage = item?.product_image;

    if (!rawImage) return DEFAULT_IMAGE;

    return {
      uri: rawImage.startsWith('http') ? rawImage : `${IMAGE_BASE_URL}${rawImage}`,
    };
  };

  const fetchRetailerProducts = async () => {
    if (!masterProductId) return;

    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      const response = await axios.get(
        `${BASE_URL}user-search/master-products/${masterProductId}/retailer-products`,
        {
          headers: { Authorization: `Bearer ${token}` },
          params: { page: 1, limit: 10 },
        }
      );

      const list = response?.data?.data?.products || [];
      setProducts(list);
    } catch (error) {
      console.log('Retailer product fetch error:', error.response?.data || error.message);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const getRetailerProductId = (item) => {
    return String(item?.product_id || item?.retailer_product_id || item?.id || '');
  };

  const fetchWishlistItems = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      const response = await axios.get(
        `${BASE_URL}user-saved-products/`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const list = response?.data?.data?.products || [];
      const wishlistMap = {};

      list.forEach(item => {
        const productId =
          item?.product?.retailer_product_id ||
          item?.product?.product_id ||
          item?.product?.id;

        if (productId !== undefined && productId !== null) {
          wishlistMap[String(productId)] = {
            wishlist_id: item.saved_product_id,
          };
        }
      });

      setWishlistItems(wishlistMap);
    } catch (error) {
      console.log('Wishlist fetch error:', error.response?.data || error.message);
    }
  };

  const fetchCartItems = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      const response = await axios.get(
        `${BASE_URL}user-cart/cart`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const itemsByRetailer = response.data?.data?.items_by_retailer || {};
      const flatItems = Object.values(itemsByRetailer).flat();
      const cartMap = {};

      flatItems.forEach(item => {
        const pid = item.product_id ?? item.product?.id ?? item.product?.product_id;
        if (pid !== undefined && pid !== null) {
          cartMap[String(pid)] = {
            cart_item_id: item.id,
            quantity: item.quantity,
          };
        }
      });

      setCartItems(cartMap);
    } catch (error) {
      console.log('Fetch Cart Error:', error.response?.data || error.message);
    }
  };

  const addToWishlist = async (productId) => {
    const token = await AsyncStorage.getItem('token');
    if (!token) return null;

    const response = await axios.post(
      `${BASE_URL}user-saved-products/`,
      {
        retailer_product_id: productId,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data?.data || null;
  };

  const removeFromWishlist = async (wishlistId) => {
    const token = await AsyncStorage.getItem('token');
    if (!token || !wishlistId) return;

    await axios.delete(
      `${BASE_URL}user-saved-products/${wishlistId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
  };

  const handleWishlist = async (item) => {
    const productId = getRetailerProductId(item);
    if (!productId) return;

    const existing = wishlistItems[productId];

    try {
      setWishlistLoadingId(productId);

      if (existing?.wishlist_id) {
        await removeFromWishlist(existing.wishlist_id);

        setWishlistItems(prev => {
          const updated = { ...prev };
          delete updated[productId];
          return updated;
        });
      } else {
        const res = await addToWishlist(productId);
        if (!res) return;

        setWishlistItems(prev => ({
          ...prev,
          [productId]: {
            wishlist_id: res.id || res.saved_product_id,
          },
        }));
      }
    } catch (error) {
      console.log('Wishlist toggle error:', error.response?.data || error.message);
    } finally {
      setWishlistLoadingId(null);
    }
  };

  const handleAddToCart = async (item) => {
    const productId = getRetailerProductId(item);
    if (!productId) return;

    try {
      setCartLoadingId(productId);

      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      const response = await axios.post(
        `${BASE_URL}user-cart/cart`,
        {
          retailer_product_id: productId,
          quantity: 1,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const cartData = response.data?.data;

      setCartItems(prev => ({
        ...prev,
        [productId]: {
          cart_item_id: cartData?.cart_item_id,
          quantity: cartData?.quantity || 1,
        },
      }));
    } catch (error) {
      console.log('Add Cart Error:', error.response?.data || error.message);
    } finally {
      setCartLoadingId(null);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchRetailerProducts();
      fetchWishlistItems();
      fetchCartItems();
    }, [masterProductId])
  );

  const ProductCard = ({ item }) => {
    const productId = getRetailerProductId(item);
    const isWishlisted = !!wishlistItems[productId];
    const isAdded = !!cartItems[productId];

    return (
      <View style={styles.medicincard}>

        {/* Wishlist */}
        <TouchableOpacity
          style={styles.wishlistIconContainer}
          onPress={() => handleWishlist(item)}
          disabled={wishlistLoadingId === productId}
        >
          {wishlistLoadingId === productId ? (
            <ActivityIndicator size="small" color="#276D94" />
          ) : (
            <Image
              source={
                isWishlisted
                  ? require('../assets/Wishlist_field.png')
                  : require('../assets/wishlist_icon.png')
              }
              style={styles.wishlistIcon}
              resizeMode="contain"
            />
          )}
        </TouchableOpacity>

        {/* Image */}
        <TouchableOpacity onPress={() =>
          navigation.navigate('ProductDetails', {
            productId: item.product_id || item.id
          })} style={styles.imageSection}>
          <View style={styles.whiteImageContainer}>
            <Image source={getImageSource(item)} style={styles.productImage} />
          </View>
        </TouchableOpacity>

        {/* Name */}
        <Text style={styles.productName} numberOfLines={2}>
          {item.product_name}
        </Text>

        {/* Store */}
        <Text style={styles.storeText} numberOfLines={1}>{item.shop_name}</Text>

        {/* Composition */}
        <Text style={styles.mrpText} numberOfLines={1}>{item.salt_composition || 'N/A'}</Text>

        {/* Company */}
        <Text style={styles.mrpText} numberOfLines={1}>{item.brand_name || 'N/A'}</Text>

        {/* Price */}
        <View style={styles.priceRow}>
          <Text style={styles.priceMain}>₹{item.price}</Text>
        </View>

        {/* Status */}
        {/* {(isAdded || isWishlisted) && (
          <View style={styles.statusRow}>
            {isAdded && <Text style={styles.statusChip}>In Cart</Text>}
            {isWishlisted && <Text style={styles.statusChip}>Wishlisted</Text>}
          </View>
        )} */}

        {/* Button */}
        <TouchableOpacity
          style={[styles.cartButton, isAdded && styles.inCartButton]}
          onPress={() =>
            isAdded
              ? navigation.navigate('cart')
              : handleAddToCart(item)
          }
          disabled={cartLoadingId === productId}
        >
          {cartLoadingId === productId ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.cartButtonText}>
              {isAdded ? 'In Cart' : 'Add To Cart'}
            </Text>
          )}
        </TouchableOpacity>

      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff', paddingTop: 10 }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image source={require('../assets/back.png')} style={styles.backIcon} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{headerTitle}</Text>
        <View style={{ width: 20 }} />
      </View>

      {loading ? (
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color="#276D94" />
        </View>
      ) : (
        <FlatList
          data={products}
          renderItem={({ item }) => <ProductCard item={item} />}
          keyExtractor={(item, index) => String(item.product_id || index)}
          numColumns={2}
          columnWrapperStyle={{ justifyContent: 'space-between', paddingHorizontal: 16 }}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Text style={styles.emptyText}>No retailer products found</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

export default ViewProductbyStore;

const styles = StyleSheet.create({
  header: {
    height: 56,
    paddingHorizontal: 16,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  backIcon: {
    width: 18,
    height: 18,
  },
  headerTitle: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    fontWeight: '600',
    color: '#111',
  },
  loaderWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingBottom: 20,
    paddingTop: 8,
  },
  emptyWrap: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
  },
  medicincard: {
    backgroundColor: '#F2F2F2',
    width: '48%',
    borderRadius: 20,
    marginBottom: 15,
    padding: 10,
    elevation: 2,
    justifyContent: 'space-between',
  },
  imageSection: {
    paddingTop: 6,
    alignItems: 'center',
    marginTop: -25,
  },
  whiteImageContainer: {
    backgroundColor: '#fff',
    width: '100%',
    height: 90,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  productImage: {
    width: '60%',
    height: '80%',
    resizeMode: 'contain',
  },
  productName: {
    fontSize: 12,
    fontWeight: '600',
    minHeight: 36,
    marginTop: 7,
  },
  storeText: {
    fontSize: 11,
    color: '#276D94',
    fontWeight: '500',
  },
  mrpText: {
    fontSize: 11,
    color: '#888',
    marginTop: 2,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  priceMain: {
    fontSize: 13,
    fontWeight: '700',
    color: '#000',
  },
  cartButton: {
    marginTop: 10,
    backgroundColor: '#276D94',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  inCartButton: {
    backgroundColor: '#034664',
  },
  cartButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 6,
  },
  statusChip: {
    fontSize: 10,
    color: '#276D94',
    backgroundColor: '#E9F4F9',
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 2,
    marginRight: 6,
    marginBottom: 4,
  },
  wishlistIconContainer: {
    width: 30,
    height: 30,
    alignSelf: 'flex-end',
    backgroundColor: '#fff',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
    elevation: 2,
    zIndex: 1,
  },
  wishlistIcon: {
    width: 20,
    height: 20,
  },
});