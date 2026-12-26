import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  FlatList,
} from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BASE_URL, { S3_BASE_URL } from '../constant/Url';
import CartBar from '../components/CartBar';

const IMAGE_BASE_URL = S3_BASE_URL;
const DEFAULT_IMAGE = require('../assets/noimage.png');

const HairCareViewAll = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [cartItems, setCartItems] = useState({});

  const hairCareList = route.params?.data || [];

  const fetchCartItems = async () => {
    try {
      const token = await AsyncStorage.getItem('token');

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
            unit_price: Number(item.price || item.product?.price || 0),
          };
        }

        const nestedPid = item.product?.id ?? item.product?.product_id;
        if ((nestedPid || nestedPid === 0) && cartMap[String(nestedPid)] === undefined) {
          cartMap[String(nestedPid)] = {
            cart_item_id: item.id,
            quantity: item.quantity,
            unit_price: Number(item.price || item.product?.price || 0),
          };
        }
      });

      setCartItems(cartMap);
    } catch (error) {
      console.log('Fetch Cart Error:', error.response?.data || error.message);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchCartItems();
    }, [])
  );

  const getImageSource = (item) => {
    const rawImage = item?.image || item?.product_image;

    if (typeof rawImage === 'string') {
      return {
        uri: rawImage.startsWith('http') ? rawImage : `${IMAGE_BASE_URL}${rawImage}`,
      };
    }

    if (rawImage) return rawImage;
    return DEFAULT_IMAGE;
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Image source={require('../assets/back.png')} style={styles.headerIcon} />
      </TouchableOpacity>

      <Text style={styles.headerTitle}>All hair-care products</Text>
    </View>
  );

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.85}
      onPress={() =>
        navigation.navigate('ViewProductbyStore', {
          product: item,
          masterProductId: item?.id || item?.master_product_id || item?.product_id,
        })
      }
    >
      <View style={styles.whiteImageContainer}>
        <Image source={getImageSource(item)} style={styles.productImage} resizeMode="contain" />
      </View>

      <Text numberOfLines={1} style={styles.productName}>
        {item.product_name || item.name || 'Hair-care product'}
      </Text>
    </TouchableOpacity>
  );

  return (
    <>
      <SafeAreaView style={styles.container}>
        <FlatList
          data={hairCareList}
          renderItem={renderItem}
          keyExtractor={(item, index) => String(item.id || item.product_id || index)}
          numColumns={2}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No hair-care products available</Text>
            </View>
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.columnWrapper}
        />
      </SafeAreaView>

      <CartBar cartItems={cartItems} products={hairCareList} searchResults={[]} />
    </>
  );
};

export default HairCareViewAll;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingBottom: 22,
  },
  header: {
    marginTop: 4,
    height: 56,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#EFEFEF',
    marginBottom: 14,
  },
  headerTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#111',
    marginLeft: 10,
  },
  headerIcon: {
    width: 18,
    height: 18,
    tintColor: '#111',
  },
  listContent: {
    paddingHorizontal: 12,
    paddingTop: 14,
    paddingBottom: 24,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  card: {
    width: '48.5%',
    backgroundColor: '#F7F8FA',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E3E6EB',
    padding: 10,
    marginBottom: 14,
  },
  whiteImageContainer: {
    backgroundColor: '#fff',
    width: '100%',
    height: 90,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  productImage: {
    width: '80%',
    height: '80%',
  },
  productName: {
    fontSize: 12,
    color: '#111',
    marginTop: 10,
    minHeight: 16,
    textAlign: 'center',
  },
  emptyState: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
  },
});