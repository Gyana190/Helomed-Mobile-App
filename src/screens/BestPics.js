import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  ImageBackground,
  ActivityIndicator,
} from 'react-native';
import React, { useCallback, useState } from 'react';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BASE_URL, { S3_BASE_URL } from '../constant/Url';

const BestPics = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [addingId, setAddingId] = useState(null);
  const [cartItems, setCartItems] = useState({});

  // ✅ Data coming from Home
  const { data = [], title = 'Best Picks for you' } = route.params || {};

  const fetchCartItems = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      const response = await axios.get(`${BASE_URL}user-cart/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });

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
      console.log('❌ Cart fetch error from BestPics:', error.response?.data || error.message);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchCartItems();
    }, [])
  );

  const addToCart = async (retailerProductId) => {
    if (!retailerProductId) return;

    try {
      setAddingId(String(retailerProductId));
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      const response = await axios.post(
        `${BASE_URL}user-cart/cart`,
        {
          retailer_product_id: retailerProductId,
          quantity: 1,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log('✅ Added to cart from BestPics:', response.data);
      fetchCartItems();
    } catch (error) {
      console.log(
        '❌ Add to cart error from BestPics:',
        error.response?.data || error.message
      );
    } finally {
      setAddingId(null);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* ===== Header ===== */}
      <View style={styles.screenHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image
            source={require('../assets/back.png')}
            style={styles.backButton}
          />
        </TouchableOpacity>

        <Text style={styles.screenTitle}>{title}</Text>
        <View style={{ width: 20 }} />
      </View>

      {/* ===== Product Grid ===== */}
      <View style={styles.gridWrapper}>
        {data.map(item => {
          const productId = item.product_id || item.id;
          const productKey = String(productId);
          const isAdded = !!cartItems[productKey];

          return (
            <View
              key={productKey}
              style={styles.card}
            >
            {item.discount_percentage > 0 && (
              <View style={styles.badgeWrapper}>
                <ImageBackground
                  source={require('../assets/quantity.png')}
                  style={styles.badgeBg}
                  resizeMode="contain"
                >
                  <Text style={styles.badgeTop}>
                    {item.discount_percentage}%
                  </Text>
                  <Text style={styles.badgeBottom}>Off</Text>
                </ImageBackground>
              </View>
            )}

            {/* Product Image */}
            <Image
              source={
                typeof item.image === 'string'
                  ? {
                    uri: `${S3_BASE_URL}${item.image}`,
                  }
                  : item.image
              }
              style={styles.productImage}
            />

            {/* Name */}
            <Text numberOfLines={2} style={styles.productName}>
              {item.name}
            </Text>

            {/* Price */}
            <Text style={styles.mrp}>₹ {item.mrp}</Text>
            <Text style={styles.price}>₹ {item.price}</Text>

            {/* Button */}
            <TouchableOpacity
              style={[styles.addBtn, isAdded && styles.inCartBtn]}
              onPress={() =>
                isAdded
                  ? navigation.navigate('cart')
                  : addToCart(productId)
              }
              disabled={addingId === productKey}
            >
              {addingId === productKey ? (
                <ActivityIndicator size="small" color="#3D7FA6" />
              ) : (
                <Text style={[styles.addText, isAdded && styles.inCartText]}>
                  {isAdded ? 'IN CART' : 'ADD'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
          );
        })}
      </View>
    </ScrollView>
  );
};

export default BestPics;


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  screenHeader: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 56,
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

  gridWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 10,
  },

  card: {
    width: '47%',
    backgroundColor: '#FFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E6E6E6',
    padding: 12,
    marginBottom: 16,
  },

  badgeWrapper: {
    alignSelf: 'flex-start',
    marginBottom: -20,
    zIndex: 1,
  },

  badgeBg: {
    height: 45,
    width: 45,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -13,
  },

  badgeTop: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },

  badgeBottom: {
    color: '#FFF',
    fontSize: 9,
  },

  productImage: {
    height: 90,
    width: '100%',
    resizeMode: 'contain',
    marginTop: 16,
  },

  productName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#000',
    marginTop: 8,
  },

  mrp: {
    fontSize: 11,
    color: '#888',
    textDecorationLine: 'line-through',
    marginTop: 4,
  },

  price: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },

  addBtn: {
    borderWidth: 1,
    borderColor: '#3D7FA6',
    borderRadius: 10,
    paddingVertical: 6,
    alignItems: 'center',
  },
  inCartBtn: {
    backgroundColor: '#034664',
    borderColor: '#034664',
  },

  addText: {
    color: '#3D7FA6',
    fontSize: 13,
    fontWeight: '600',
  },
  inCartText: {
    color: '#fff',
  },
});
