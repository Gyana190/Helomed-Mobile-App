import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, FlatList, ActivityIndicator } from 'react-native'
import React, { useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BASE_URL, { S3_BASE_URL } from '../constant/Url';


const DEFAULT_IMAGE = require('../assets/noimage.png');


const Wishlist = ({ navigation }) => {
  const [wishlistItems, setWishlistItems] = useState({});
  const [wishlistProducts, setWishlistProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cartItems, setCartItems] = useState({});
  const [addingId, setAddingId] = useState(null);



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


  // ***********************************************************************
  const fetchCartItems = async () => {
    try {
      const token = await AsyncStorage.getItem('token');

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
        const pid =
          item.product_id ??
          item.product?.id ??
          item.product?.product_id;

        if (pid !== undefined && pid !== null) {
          cartMap[String(pid)] = {
            cart_item_id: item.id,
            quantity: item.quantity,
          };
        }
      });

      setCartItems(cartMap);

    } catch (error) {
      console.log("Fetch Cart Error:", error);
    }
  };
  // *************************************************

 const handleAddToCart = async (item) => {
  try {
    const productId = String(
      item.product.retailer_product_id || item.product.id
    );

    setAddingId(productId);

    const token = await AsyncStorage.getItem('token');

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

    const cartData = response.data.data;

    setCartItems(prev => ({
      ...prev,
      [productId]: {
        cart_item_id: cartData.cart_item_id,
        quantity: cartData.quantity,
      }
    }));

  } catch (error) {
    console.log("Add Cart Error:", error);
  } finally {
    setAddingId(null);
  }
};


  // *********************************************************************

 const handleRemoveFromCart = async (item) => {
  try {
    const productId = String(
      item.product.retailer_product_id || item.product.id
    );

    setAddingId(productId);

    const token = await AsyncStorage.getItem('token');

    const cartItemId = cartItems[productId]?.cart_item_id;

    await axios.delete(
      `${BASE_URL}user-cart/cart/item/${cartItemId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    setCartItems(prev => {
      const updated = { ...prev };
      delete updated[productId];
      return updated;
    });

  } catch (error) {
    console.log("Remove Cart Error:", error);
  } finally {
    setAddingId(null);
  }
};


  useEffect(() => {
    fetchWishlistItems();
    fetchCartItems(); // ✅ ADD THIS
  }, []);

  // *************************************************************

  const removeFromWishlist = async (savedProductId) => {
    try {
      const token = await AsyncStorage.getItem("token");

      const response = await axios.delete(
        `${BASE_URL}user-saved-products/${savedProductId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Wishlist Removed:", response.data);

      // ✅ Remove item from UI
      setWishlistProducts(prev =>
        prev.filter(item => item.saved_product_id !== savedProductId)
      );

    } catch (error) {
      console.log("Remove Wishlist Error:", error.response?.data || error.message);
    }
  };


  const fetchWishlistItems = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("token");

      const response = await axios.get(
        `${BASE_URL}user-saved-products/`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      console.log("Wishlist API:", response.data);

      const list = response.data?.data?.products || [];

      setWishlistProducts(list);   // ✅ ADD THIS

      const wishlistMap = {};

      list.forEach(item => {
        wishlistMap[item.product.id] = {
          wishlist_id: item.saved_product_id
        };
      });

      setWishlistItems(wishlistMap);

    } catch (error) {
      console.log("Wishlist fetch error:", error);
    } finally {
      setLoading(false); // stop loading
    }
  };

  const ProductCard = ({ item }) => {
    const product = item.product;
    const productId = String(
      product.retailer_product_id || product.id
    );

  const isAdded = !!cartItems[productId];
  const addedQty = cartItems[productId]?.quantity;

    return (
      <View style={styles.medicincard}>

        <View style={styles.topRow}>
          <View style={{ flex: 1 }} />

          <TouchableOpacity
            style={styles.wishlistIconContainer}
            onPress={() => removeFromWishlist(item.saved_product_id)}
          >
            <Image
              source={require('../assets/Wishlist_field.png')}
              style={styles.wishlistIcon}
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.imageSection}
          onPress={() =>
            navigation.navigate('ProductDetails', {
              productId: product.retailer_product_id || product.id,
            })
          }
          activeOpacity={0.85}
        >
          <View style={styles.whiteImageContainer}>
            <Image
              source={
                getImageUrl(product?.product_image)
                  ? { uri: getImageUrl(product?.product_image) }
                  : DEFAULT_IMAGE
              }
              style={styles.productImage}
            />
          </View>
        </TouchableOpacity>

        <Text style={styles.productName} numberOfLines={2}>
          {product.product_name}
        </Text>

        <Text style={styles.storeText}>
          {product?.retailer?.shop_name || "Pharmacy Store"}
        </Text>

        <Text style={styles.mrpText}>{product.salt_composition}</Text>
        <Text style={styles.mrpText}>{product.brand_name}</Text>

        <View style={styles.priceRow}>
          <Text style={styles.mrpStrike}>₹{product.mrp}</Text>
          <Text style={styles.priceMain}>₹{product.price}</Text>
        </View>

        <TouchableOpacity
          style={[
            styles.cartButton,
            isAdded && { backgroundColor: "#034664" }
          ]}
          onPress={() =>
            isAdded
              ? handleRemoveFromCart(item)
              : handleAddToCart(item)
          }
          disabled={addingId === productId}
        >
          {addingId === productId ?  (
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
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <View style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Image
              source={require('../assets/back.png')}
              style={styles.backIcon}
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Wishlist</Text>
        </View>
        {loading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#276D94" />
          </View>
        ) : (
          <FlatList
            data={wishlistProducts}
            renderItem={({ item }) => <ProductCard item={item} />}
            keyExtractor={(item) => item.saved_product_id.toString()}
            numColumns={2}
            columnWrapperStyle={{ justifyContent: 'space-between', paddingHorizontal: 16 }}
            contentContainerStyle={{ paddingTop: 20 }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Image
                  source={require('../assets/empty_Wishlist.jpg')}
                  style={styles.emptyImage}
                />
                <Text style={styles.emptyTitle}>Your Wishlist is Empty</Text>
                <Text style={styles.emptySubText}>
                  Looks like you haven’t added anything yet
                </Text>

                <TouchableOpacity
                  style={styles.shopButton}
                  onPress={() => navigation.navigate('MainTabs')}
                >
                  <Text style={styles.shopButtonText}>Start Shopping</Text>
                </TouchableOpacity>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  )
}

export default Wishlist;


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
  medicincard: {
    backgroundColor: '#F2F2F2',
    width: '48%',
    borderRadius: 20,
    marginBottom: 15,
    padding: 10,
    elevation: 2,
    justifyContent: 'space-between',
  },

  topRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },

  wishlistIconContainer: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    zIndex: 1,
  },

  wishlistIcon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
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
    height: "80%",
    resizeMode: 'contain',
  },

  productName: {
    fontSize: 13,
    fontWeight: '500',
    minHeight: 36,
    marginTop: 6,
  },

  storeText: {
    fontSize: 11,
    color: '#276D94',
    marginTop: 4,
    fontWeight: '500',
  },

  mrpText: {
    fontSize: 11,
    color: '#999',
    marginTop: 4,
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },

  mrpStrike: {
    fontSize: 11,
    color: '#999',
    textDecorationLine: 'line-through',
    marginRight: 6,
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

  cartButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
    marginTop: 170,
  },

  emptyImage: {
    width: 180,
    height: 180,
    resizeMode: 'contain',
    marginBottom: 15,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  emptySubText: {
    fontSize: 13,
    color: '#777',
    marginBottom: 20,
  },

  shopButton: {
    backgroundColor: '#276D94',
    paddingHorizontal: 25,
    paddingVertical: 10,
    borderRadius: 8,
  },

  shopButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
})