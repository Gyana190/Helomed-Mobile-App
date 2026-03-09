import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, FlatList, ActivityIndicator } from 'react-native'
import React, { useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BASE_URL from '../constant/Url';


const DEFAULT_IMAGE = require('../assets/noimage.png');



const Wishlist = ({ navigation }) => {
  const [wishlistItems, setWishlistItems] = useState({});
  const [wishlistProducts, setWishlistProducts] = useState([]);
  const [loading, setLoading] = useState(true);


  const removeFromWishlist = async (savedProductId) => {
    try {
      setLoading(true);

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

  useEffect(() => {
    fetchWishlistItems();
  }, []);

  const ProductCard = ({ item }) => {
    const product = item.product;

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

        <View style={styles.imageSection}>
          <View style={styles.whiteImageContainer}>
            <Image source={DEFAULT_IMAGE} style={styles.productImage} />
          </View>
        </View>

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

        <TouchableOpacity style={styles.cartButton}>
          <Text style={styles.cartButtonText}>Add To Cart</Text>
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