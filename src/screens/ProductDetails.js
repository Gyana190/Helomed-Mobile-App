import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useRoute } from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BASE_URL from '../constant/Url';

const ProductDetails = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { productId } = route.params;
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProductDetails();
  }, []);

  const fetchProductDetails = async () => {
    try {
      const token = await AsyncStorage.getItem("token");

      console.log("Fetching details for ID:", productId);

      const response = await axios.get(
        `${BASE_URL}user-products/products/${productId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      console.log("Product Details:", response.data);

      if (response.data.success) {
        setProduct(response.data.data);
      }

    } catch (error) {
      console.log("Product Details Error:", error.response?.data);
    } finally {
      setLoading(false);
    }
  };



  const images = [
    require('../assets/baby lotion.webp'),
    require('../assets/baby lotion 2.webp'),
    require('../assets/baby lotion 3.webp'),
    require('../assets/baby lotion 4.webp'),
  ];

  const [selectedImage, setSelectedImage] = useState(images[0]);
  const [qty, setQty] = useState('400ml');

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#276D94" />
      </View>
    )
  }

  return (
    <SafeAreaView style={styles.container}>

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image source={require('../assets/back.png')} style={styles.icon} />
        </TouchableOpacity>
        <View style={styles.headerRight}>
          <Image source={require('../assets/details_search.png')} style={styles.icon} />
          <Image source={require('../assets/detail_cart.png')} style={styles.icon} />
          <Image source={require('../assets/details_wishlist.png')} style={styles.icon} />
        </View>
      </View>

      <ScrollView>

        {/* IMAGE SECTION */}
        <View style={styles.imageSection}>
          {/* Thumbnails */}
          <View style={styles.thumbnailContainer}>
            {images.map((img, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.thumbnailBox,
                  selectedImage === img && styles.activeThumb
                ]}
                onPress={() => setSelectedImage(img)}
              >
                <Image source={img} style={styles.thumbnail} />
              </TouchableOpacity>
            ))}
          </View>
          {/* Main Image */}
          <View style={styles.mainImageContainer}>
            <Image
              source={
                product?.product_image
                  ? { uri: `https://helomed.s3.ap-south-2.amazonaws.com/${product.product_image}` }
                  : require('../assets/noimage.png')
              }
              style={styles.mainImage}
            />
          </View>
          {/* Right Icons */}
          <View style={styles.rightIcons}>
            <TouchableOpacity style={styles.iconBtn}>
              <Image
                source={require('../assets/detailswishlist2.png')}
                style={styles.sideIcon}
              />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn}>
              <Image
                source={require('../assets/share.png')}
                style={styles.sideIcon}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* PRODUCT INFO */}
        <View style={styles.infoContainer}>

          {/* Title + Rating */}
          <View style={styles.titleRow}>
            <Text style={styles.title}>
              {product?.product_name}
            </Text>

            <View style={styles.descRatingRow}>
              <Text style={styles.description}>
                {product?.description}
              </Text>

              <View style={styles.ratingBox}>
                <Text style={styles.rating}>4.5</Text>
                <Image
                  source={require('../assets/details_star.png')}
                  style={styles.star}
                />
                <Text style={styles.review}>234 reviews</Text>
              </View>
            </View>

          </View>
          {/* DESCRIPTION */}
          <Text style={styles.description}>
            {product?.description}
          </Text>


          <Text style={styles.composition}>
            Composition: {product?.salt_composition}
          </Text>

          {/* PRICE */}
          <View style={styles.priceRow}>
            <Text style={styles.mrp}>₹{product?.price}</Text>
            <Text style={styles.strike}>MRP ₹{product?.mrp}</Text>
            <Text style={styles.discount}>{product?.discount_percentage}% OFF</Text>
          </View>

          {/* DELIVERY */}
          <View style={styles.deliveryRow}>
            <View style={styles.pill}>
              <Image source={require('../assets/location.png')} style={styles.smallIcon} />
              <Text style={styles.pillText}>{product?.retailer?.address}</Text>
            </View>

            <View style={styles.pill}>
              <Image source={require('../assets/watch.png')} style={styles.smallIcon} />
              <Text style={styles.pillText}>{product?.delivery_time}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* BOTTOM BUTTONS */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.cartBtn}>
          <Image source={require('../assets/detail_cart.png')} style={styles.cartIcon} />
          <Text style={styles.cartText}>Add to cart</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.buyBtn}>
          <Text style={styles.buyText}>Buy Now</Text>
        </TouchableOpacity>
      </View>

    </SafeAreaView>
  );
};

export default ProductDetails;

const styles = StyleSheet.create({

  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    elevation: 4,
    backgroundColor: '#fff',
    marginBottom: 20,
  },
  headerRight: {
    flexDirection: 'row'
  },
  icon: {
    width: 25,
    height: 25,
    marginLeft: 15
  },
  imageSection: {
    flexDirection: 'row',
    paddingHorizontal: 10
  },
  thumbnailContainer: {
    width: 70
  },
  thumbnailBox: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 5,
    marginBottom: 10
  },
  activeThumb: {
    borderColor: '#2b6cb0'
  },
  thumbnail: {
    width: 50,
    height: 50,
    resizeMode: 'contain'
  },
  mainImageContainer: {
    flex: 1,
    alignItems: 'center'
  },
  mainImage: {
    width: 170,
    height: 300,
    resizeMode: 'contain'
  },
  infoContainer: {
    padding: 15
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    width: '75%'
  },
  ratingBox: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  rating: {
    fontWeight: '600'
  },
  star: {
    width: 14,
    height: 14
  },
  review: {
    fontSize: 10,
    color: 'gray'
  },
  composition: {
    marginTop: 5,
    color: 'gray'
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8
  },
  mrp: {
    fontWeight: '700',
    fontSize: 16
  },
  strike: {
    marginLeft: 8,
    textDecorationLine: 'line-through',
    color: 'gray'
  },
  discount: {
    marginLeft: 8,
    color: 'green'
  },
  deliveryRow: {
    marginTop: 20
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F0FE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    marginRight: 10,
    marginTop: 5,
    alignSelf: 'flex-start',
  },
  pillText: {
    marginLeft: 5,
    fontSize: 12
  },
  smallIcon: {
    width: 14,
    height: 14
  },
  qtyTitle: {
    marginTop: 15,
    fontWeight: '600'
  },
  qtyRow: {
    flexDirection: 'row',
    marginTop: 8
  },
  qtyBtn: {
    borderWidth: 1,
    borderColor: '#ccc',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
    marginRight: 10
  },
  activeQty: {
    backgroundColor: '#2b6cb0'
  },
  activeQtyText: {
    color: '#fff'
  },
  bottomBar: {
    flexDirection: 'row',
    padding: 10,
    borderTopWidth: 1,
    borderColor: '#eee'
  },
  cartBtn: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    borderRadius: 8,
    marginRight: 10
  },
  cartIcon: {
    width: 16,
    height: 16,
    marginRight: 5
  },
  buyBtn: {
    flex: 1,
    backgroundColor: '#276D94',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8
  },
  buyText: {
    color: '#fff',
    fontWeight: '600'
  },
  cartText: {
    fontWeight: '600'
  },
  rightIcons: {
    justifyContent: 'flex-start',
    alignItems: 'center',
    marginLeft: 8
  },
  iconBtn: {
    backgroundColor: '#fff',
    padding: 8,
    borderRadius: 20,
    marginBottom: 12,
    elevation: 3
  },
  sideIcon: {
    width: 22,
    height: 22,
    resizeMode: 'contain'
  },
  descRatingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginTop: 6
  },

  description: {
    flex: 1,
    fontSize: 13,
    color: '#555',
    lineHeight: 18,
    marginRight: 10
  },
});