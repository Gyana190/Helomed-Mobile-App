import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useRoute } from '@react-navigation/native';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BASE_URL, { S3_BASE_URL } from '../constant/Url';

const normalizeImagePaths = (input) => {
  const output = [];

  const pushValue = (value) => {
    if (!value) return;

    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed) return;

      if (
        (trimmed.startsWith('[') && trimmed.endsWith(']')) ||
        (trimmed.startsWith('{') && trimmed.endsWith('}'))
      ) {
        try {
          const parsed = JSON.parse(trimmed);
          pushValue(parsed);
          return;
        } catch (error) {
          output.push(trimmed);
          return;
        }
      }

      output.push(trimmed);
      return;
    }

    if (Array.isArray(value)) {
      value.forEach(entry => pushValue(entry));
      return;
    }

    if (typeof value === 'object') {
      if (typeof value.uri === 'string') output.push(value.uri);
      else if (typeof value.url === 'string') output.push(value.url);
      else if (typeof value.path === 'string') output.push(value.path);
      return;
    }
  };

  pushValue(input);
  return output.filter(Boolean);
};

const toImageUrl = (path) => {
  if (!path) return null;
  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(path);
  return hasScheme ? path : `${S3_BASE_URL}${path}`;
};

const ProductDetails = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { productId } = route.params;
  console.log("🔥 Received Product ID:", productId);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [cartItems, setCartItems] = useState({});
  const [adding, setAdding] = useState(false);
  const [buyingNow, setBuyingNow] = useState(false);
  const [wishlistItems, setWishlistItems] = useState({});
  const [wishlistLoading, setWishlistLoading] = useState(false);
  

  useEffect(() => {
    fetchProductDetails();
    fetchCartItems();
    fetchWishlistItems(); // ✅ ADD
  }, []);

  const images = normalizeImagePaths(product?.product_image);

  useEffect(() => {
    if (images.length > 0) {
      setSelectedImage(toImageUrl(images[0]));
    } else {
      setSelectedImage(null);
    }
  }, [product?.product_image]);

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
  // ************************************************************************

  const fetchCartItems = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem("token");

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

        if (pid !== undefined) {
          cartMap[String(pid)] = {
            cart_item_id: item.id,
            quantity: item.quantity,
          };
        }
      });

      setCartItems(cartMap);

    } catch (error) {
      console.log("Cart Fetch Error:", error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchCartItems();
    }, [fetchCartItems])
  );


  // *****************************************

  const handleAddToCart = async () => {
    try {
      setAdding(true);

      const token = await AsyncStorage.getItem("token");

      const res = await axios.post(
        `${BASE_URL}user-cart/cart`,
        {
          retailer_product_id: productId,
          quantity: 1,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.data?.success) {
        fetchCartItems(); // refresh
      }

    } catch (error) {
      console.log("Add Cart Error:", error.response?.data);
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    try {
      if (isOutOfStock) {
        navigation.navigate("cart", {
          buyNow: true,
          productId,
          product,
        });
        return;
      }

      setBuyingNow(true);

      const token = await AsyncStorage.getItem("token");

      const res = await axios.post(
        `${BASE_URL}user-cart/cart`,
        {
          retailer_product_id: productId,
          quantity: 1,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.data?.success) {
        await fetchCartItems();
      }

      navigation.navigate("cart", {
        buyNow: true,
        productId,
        product,
      });

    } catch (error) {
      console.log("Buy Now Error:", error.response?.data || error.message);
    } finally {
      setBuyingNow(false);
    }
  };
  // *********************************************************

  const isAdded = !!cartItems[String(productId)];

  const isOutOfStock =
    product?.stock === 0 || product?.available_quantity === 0;

  const isWishlisted = !!wishlistItems[String(productId)];
  // **************************************************************************
  const fetchWishlistItems = async () => {
    try {
      const token = await AsyncStorage.getItem("token");

      const response = await axios.get(
        `${BASE_URL}user-saved-products/`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const list = response.data?.data?.products || [];

      const wishlistMap = {};

      list.forEach(item => {
        wishlistMap[item.product.id] = {
          wishlist_id: item.saved_product_id
        };
      });

      setWishlistItems(wishlistMap);

    } catch (error) {
      console.log("Wishlist fetch error:", error);
    }
  };
  // **************************************************
  const addToWishlist = async (productId) => {
    try {
      const token = await AsyncStorage.getItem("token");

      const response = await axios.post(
        `${BASE_URL}user-saved-products/`,
        {
          retailer_product_id: productId,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      return response.data.data;

    } catch (error) {
      console.log("Add Wishlist Error:", error.response?.data);
    }
  };

  const removeFromWishlist = async (id) => {
    try {
      const token = await AsyncStorage.getItem("token");

      await axios.delete(
        `${BASE_URL}user-saved-products/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

    } catch (error) {
      console.log("Remove Wishlist Error:", error.response?.data);
    }
  };
  // *****************************************************************************
  const handleWishlist = async () => {
    const existing = wishlistItems[productId];

    try {
      setWishlistLoading(true);

      if (existing) {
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
            wishlist_id: res.id
          }
        }));
      }

    } catch (error) {
      console.log("Wishlist Toggle Error:", error);
    } finally {
      setWishlistLoading(false);
    }
  };
  // *******************************************************
  const handleShare = async () => {
    try {
      const result = await Share.share({
        message: `Check out this product:\n\n${product?.product_name}\n\nPrice: ₹${product?.price}\n\n${product?.description}`,
      });

      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          console.log("Shared with activity type:", result.activityType);
        } else {
          console.log("Product shared successfully");
        }
      } else if (result.action === Share.dismissedAction) {
        console.log("Share dismissed");
      }
    } catch (error) {
      console.log("Share error:", error);
    }
  };
  // ********************************************************** 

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
          {/* SEARCH */}
          <TouchableOpacity onPress={() => navigation.navigate("Search_Page")}>
            <Image
              source={require('../assets/details_search.png')}
              style={styles.icon}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate("cart")}>
            <Image
              source={require('../assets/detail_cart.png')}
              style={styles.icon}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate("Wishlist")}>
            <Image
              source={require('../assets/details_wishlist.png')}
              style={styles.icon}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView>

        {/* IMAGE SECTION */}
        {/* IMAGE SECTION */}
        <View style={styles.imageSection}>
          {/* Thumbnails */}
          <View style={styles.thumbnailContainer}>
            {images.map((img, index) => {
              const uri = toImageUrl(img);
              if (!uri) return null;
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.thumbnailBox,
                    selectedImage === uri && styles.activeThumb
                  ]}
                  onPress={() => setSelectedImage(uri)}
                >
                  <Image source={{ uri }} style={styles.thumbnail} />
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Main Image */}
          <View style={styles.mainImageContainer}>
            {selectedImage ? (
              <Image source={{ uri: selectedImage }} style={styles.mainImage} />
            ) : (
              <Image source={require('../assets/noimage.png')} style={styles.mainImage} />
            )}
          </View>

          {/* Right Icons */}
          <View style={styles.rightIcons}>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={handleWishlist}
              disabled={wishlistLoading}
            >
              {wishlistLoading ? (
                <ActivityIndicator size="small" color="#000" />
              ) : (
                <Image
                  source={
                    isWishlisted
                      ? require('../assets/Wishlist_field.png') // filled ❤️
                      : require('../assets/wishlist_icon.png') // outline 🤍
                  }
                  style={styles.sideIcon}
                />
              )}
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={handleShare}>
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
                <Text style={styles.rating}>{product?.retailer?.average_rating ?? 0}</Text>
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

            {/* <View style={styles.pill}>
              <Image source={require('../assets/watch.png')} style={styles.smallIcon} />
              <Text style={styles.pillText}>{product?.delivery_time}</Text>
            </View> */}
          </View>
        </View>
      </ScrollView>

      {/* BOTTOM BUTTONS */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[
            styles.cartBtn,
            (isAdded || isOutOfStock) && { backgroundColor: "#f2f2f2", borderWidth: 1 }
          ]}
          onPress={() => {
            if (isAdded || isOutOfStock) {
              navigation.navigate("cart");
            } else {
              handleAddToCart();
            }
          }}
          disabled={adding}
        >
          {adding ? (
            <ActivityIndicator size="small" color="#000" />
          ) : (
            <>
              <Image
                source={require('../assets/detail_cart.png')}
                style={styles.cartIcon}
              />
              <Text style={styles.cartText}>
                {isOutOfStock
                  ? "Go to Cart"   // or "Out of Stock"
                  : isAdded
                    ? "Go to Cart"
                    : "Add to Cart"}
              </Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.buyBtn}
          onPress={handleBuyNow}
          disabled={buyingNow}
        >
          {buyingNow ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.buyText}>Buy Now</Text>
          )}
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