import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BASE_URL, { S3_BASE_URL } from '../constant/Url';

const { width } = Dimensions.get('window');
const DEFAULT_IMAGE = require('../assets/noimage.png');
const IMAGE_BASE_URL = S3_BASE_URL;

const HomeSearch = () => {
  const navigation = useNavigation();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(1);
  const [wishlistItems, setWishlistItems] = useState({});
  const [wishlistLoadingId, setWishlistLoadingId] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [suggestionVisible, setSuggestionVisible] = useState(false);
  const [searchDone, setSearchDone] = useState(false);
  const [pharmacies, setPharmacies] = useState([]);
  const [cartItems, setCartItems] = useState({});
  const [cartLoadingId, setCartLoadingId] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const searchTimeout = useRef(null);

  // const pharmacies = [
  //   {
  //     id: 101,
  //     name: 'Apollo Pharmacy',
  //     rating: 4.4,
  //     reviews: '(79k)',
  //     address: 'Bagadaga Bhubaneswar',
  //     category: 'Pets Pharmaceuticals',
  //     distance: '10-15 mins',
  //     location: '1.5km',
  //     image: DEFAULT_IMAGE,
  //     isOpen: true,

  //     products: [
  //       {
  //         id: 1,
  //         name: 'Paracetamol 500mg',
  //         composition: 'Pain Relief',
  //         companyName: 'Cipla',
  //         mrp: 120,
  //         price: 95,
  //         image: DEFAULT_IMAGE,
  //         storeName: 'Apollo Store',
  //       },
  //       {
  //         id: 2,
  //         name: 'Vitamin C Tablets',
  //         composition: 'Immunity Booster',
  //         companyName: 'Himalaya',
  //         mrp: 200,
  //         price: 150,
  //         image: DEFAULT_IMAGE,
  //         storeName: 'Apollo Store',
  //       },
  //     ],
  //   },

  //   {
  //     id: 102,
  //     name: 'MedPlus Pharmacy',
  //     rating: 4.6,
  //     reviews: '(45k)',
  //     address: 'Patia Bhubaneswar',
  //     category: 'Pets Pharmaceuticals',
  //     distance: '8-12 mins',
  //     location: '1.2km',
  //     image: DEFAULT_IMAGE,
  //     isOpen: true,

  //     products: [
  //       {
  //         id: 3,
  //         name: 'Dolo 650',
  //         composition: 'Fever',
  //         companyName: 'Micro Labs',
  //         mrp: 150,
  //         price: 110,
  //         image: DEFAULT_IMAGE,
  //         storeName: 'MedPlus',
  //       },
  //     ],
  //   },
  // ];
 


  const products = [
    {
      id: 1,
      name: 'Paracetamol 500mg',
      composition: 'Pain Relief',
      companyName: 'Cipla',
      mrp: 120,
      price: 95,
      image: DEFAULT_IMAGE,
      storeName: 'Apollo Store',
      category_id: 2,
    },
    {
      id: 2,
      name: 'Vitamin C Tablets',
      composition: 'Immunity Booster',
      companyName: 'Himalaya',
      mrp: 200,
      price: 150,
      image: DEFAULT_IMAGE,
      storeName: 'MedPlus',
      category_id: 2,
    },
  ];

  const fetchRetailers = async (pageNumber = 1) => {
    if (loadingMore) return;

    try {
      if (pageNumber === 1) setLoading(true);
      else setLoadingMore(true);

      const token = await AsyncStorage.getItem('token');

      const res = await axios.get(
        `${BASE_URL}user-search/retailers?page=${pageNumber}&limit=10`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const list = res.data?.data?.retailers || [];

      const formatted = list.map(item => ({
        id: item.id,
        name: item.shop_name,
        address: item.full_address,
        phone: item.phone,
        image: item.shop_photo
          ? { uri: IMAGE_BASE_URL + item.shop_photo }
          : DEFAULT_IMAGE,
        rating: 4.2,
        reviews: "(0)",
        // distance: "N/A",
        // location: "N/A",
      }));

      // 🔥 KEY CHANGE: append instead of replace
      if (pageNumber === 1) {
        setPharmacies(formatted);
      } else {
        setPharmacies(prev => [...prev, ...formatted]);
      }

      // ✅ stop if no more data
      if (list.length < 10) {
        setHasMore(false);
      }

    } catch (error) {
      console.log("Retailer list error:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  React.useEffect(() => {
    fetchRetailers();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      fetchWishlistItems();
      fetchCartItems();
    }, [])
  );


  const loadMore = () => {
    if (!hasMore || loadingMore || loading) return;

    const nextPage = page + 1;
    setPage(nextPage);
    fetchRetailers(nextPage);
  };
  // **************************************************************************

  const fetchSuggestions = async (query) => {
    if (!query.trim()) {
      setSuggestions([]);
      setSuggestionVisible(false);
      return;
    }

    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');

      const res = await axios.get(
        `${BASE_URL}user-search/search-suggestions`,
        {
          headers: { Authorization: `Bearer ${token}` },
          params: { q: query },
        }
      );

      const list = res.data?.data?.suggestions || [];
      console.log("suggestion response", res);

      setSuggestions(list);
      setSuggestionVisible(true);
    } catch (e) {
      console.log("Suggestion error:", e);
    } finally {
      setLoading(false);
    }
  };
  // ************************************************************************


  const fetchSearchResults = async (query) => {
    setLoading(true);

    try {
      const token = await AsyncStorage.getItem('token');

      const res = await axios.get(`${BASE_URL}user-search/search`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { q: query, page: 1, limit: 10 },
      });

      const results = res.data?.data?.results?.data || [];
      const type = res.data?.data?.results?.type;
      console.log("search response", res);

      // ✅ If RETAILER → format pharmacy data
      if (type === "RETAILER") {
        const formatted = results.map(item => ({
          id: item.retailer_id,
          name: item.shop_name,
          address: item.full_address,
          phone: item.phone,
          image: item.shop_photo
            ? { uri: item.shop_photo }
            : DEFAULT_IMAGE,
          rating: 4.2, // optional static
          reviews: "(0)",
          // distance: "N/A",
          // location: "N/A",
        }));

        setSearchResults(formatted);
        setActiveCategory(1); // 👉 switch to Pharmacy tab
      }
      // ✅ PRODUCT SEARCH (🔥 THIS IS NEW)
      else if (type === "PRODUCT") {
        const formatted = results.map(item => ({
          id: item.product_id,
          retailer_product_id: item.retailer_product_id || item.product_id,
          name: item.product_name,
          composition: item.salt_composition || "N/A",
          companyName: item.brand_name || "N/A",
          mrp: item.mrp || item.price,
          price: item.price,
          image: item.product_image
            ? {
              uri: item.product_image.startsWith('http')
                ? item.product_image
                : IMAGE_BASE_URL + item.product_image,
            }
            : DEFAULT_IMAGE,
          storeName: item.shop_name,
        }));

        setSearchResults(formatted);
        setActiveCategory(2); // 👉 switch to Product tab
      }
      setSearchDone(true);

    } catch (e) {
      console.log("Search error:", e);
    } finally {
      setLoading(false);
    }
  };
  // ************************************************************************

  const handleSearchChange = text => {
    setSearchQuery(text);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);

    if (text.trim().length > 0) {
      setSuggestionVisible(true);

      searchTimeout.current = setTimeout(() => {
        fetchSuggestions(text);
        fetchSearchResults(text);
        setSearchDone(true);
      }, 400);
    } else {
      setSuggestionVisible(false);
      setSuggestions([]);
      setSearchResults([]);
      setSearchDone(false);
    }
  };
  // ************************************************************************

  const handleSuggestionClick = name => {
    setSearchQuery(name);
    setSuggestions([]);
    setSuggestionVisible(false);
    setSearchDone(true);
    fetchSearchResults(name);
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

      const list = response.data?.data?.products || [];
      const wishlistMap = {};

      list.forEach(item => {
        const productId = item.product?.retailer_product_id || item.product?.id;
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

  const addToWishlist = async (productId) => {
    try {
      const token = await AsyncStorage.getItem('token');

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

      return response.data?.data;
    } catch (error) {
      console.log('Add Wishlist Error:', error.response?.data || error.message);
    }
  };

  const removeFromWishlist = async (id) => {
    try {
      const token = await AsyncStorage.getItem('token');

      await axios.delete(
        `${BASE_URL}user-saved-products/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
    } catch (error) {
      console.log('Remove Wishlist Error:', error.response?.data || error.message);
    }
  };

  const handleWishlist = async (item) => {
    const productId = String(item.retailer_product_id || item.id);
    const existing = wishlistItems[productId];

    try {
      setWishlistLoadingId(productId);

      if (existing) {
        await removeFromWishlist(existing.wishlist_id);

        setWishlistItems(prev => {
          const updated = { ...prev };
          delete updated[productId];
          return updated;
        });
      } else {
        const res = await addToWishlist(item.retailer_product_id || item.id);
        if (!res) return;

        setWishlistItems(prev => ({
          ...prev,
          [productId]: {
            wishlist_id: res.id,
          },
        }));
      }
    } catch (error) {
      console.log('Wishlist toggle error:', error.response?.data || error.message);
    } finally {
      setWishlistLoadingId(null);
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

  const handleAddToCart = async (item) => {
    const productId = String(item.retailer_product_id || item.id);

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

  const handleRemoveFromCart = async (item) => {
    const productId = String(item.retailer_product_id || item.id);

    try {
      setCartLoadingId(productId);

      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      const cartItemId = cartItems[productId]?.cart_item_id;
      if (!cartItemId) return;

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
      console.log('Remove Cart Error:', error.response?.data || error.message);
    } finally {
      setCartLoadingId(null);
    }
  };

  const PharmacyCard = ({ item }) => (
    <TouchableOpacity
      style={styles.pharmacyCard}
      onPress={() =>
        navigation.navigate('PharmacyDetails', {
          retailerId: item.id || item.retailer_id,
          pharmacy: item,
        })
      }
    >
      <Image source={item.image} style={styles.pharmacyImage} />

      <View style={styles.pharmacyInfo}>
        <Text style={styles.pharmacyName}>{item.name}</Text>

        <View style={styles.ratingRow}>
          <Text style={styles.ratingText}>⭐ {item.rating} {item.reviews}</Text>
        </View>

        <Text style={styles.categoryText}>{item.address}</Text>

        <View style={styles.locationRow}>
          {/* <Text style={styles.deliveryTime}>{item.distance} • {item.location}</Text> */}
        </View>
      </View>
    </TouchableOpacity>
  );

  const ProductCard = ({ item }) => {
    const productId = String(item.retailer_product_id || item.id);
    const isWishlisted = !!wishlistItems[productId];
    const isAdded = !!cartItems[productId];


    return (
      <View style={styles.medicincard}>

        {/* ❤️ Wishlist Icon */}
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
              style={styles.wishlistIcon} resizeMode='contain'
            />
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() =>
          navigation.navigate('ProductDetails', {
            productId: item.retailer_product_id || item.id
          })} style={styles.imageSection}>
          <View style={styles.whiteImageContainer}>
            <Image source={item.image} style={styles.productImage} />
          </View>
        </TouchableOpacity>

        <Text style={styles.productName} numberOfLines={2}>
          {item.name}
        </Text>

        <Text style={styles.storeText} numberOfLines={1}>
          {item.storeName}
        </Text>

        <Text style={styles.mrpText}>{item.composition}</Text>
        <Text style={styles.mrpText}>{item.companyName}</Text>

        <View style={styles.priceRow}>
          <Text style={styles.mrpStrike}>₹{item.mrp}</Text>
          <Text style={styles.priceMain}>₹{item.price}</Text>
        </View>

        <TouchableOpacity
          style={[styles.cartButton, isAdded && styles.inCartButton]}
          onPress={() =>
            isAdded
              ? handleRemoveFromCart(item)
              : handleAddToCart(item)
          }
          disabled={cartLoadingId === productId}
        >
          {cartLoadingId === productId ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.cartButtonText}>{isAdded ? 'In Cart' : 'Add To Cart'}</Text>
          )}
        </TouchableOpacity>

      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Search Bar */}
        <View style={styles.searchContainerOuter}>
          <View style={styles.searchRow}>
            <View style={styles.searchBarContainer}>
              <Image source={require('../assets/search.png')} style={styles.searchIcon} />

              <TextInput
                style={styles.searchInput}
                placeholder="Search here..."
                placeholderTextColor="#999"
                value={searchQuery}
                onChangeText={handleSearchChange}
              />

              {loading && <ActivityIndicator size="small" color="#276D94" />}
            </View>
          </View>

          {/* ✅ MOVE DROPDOWN HERE */}
          {suggestionVisible && suggestions.length > 0 && (
            <View style={styles.suggestionDropdown}>
              <FlatList
                keyboardShouldPersistTaps="handled"
                data={suggestions}
                keyExtractor={(item, index) =>
                  item?.id ? item.id.toString() : index.toString()
                }
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.suggestionItem}
                    onPress={() => handleSuggestionClick(item)}
                  >
                    <Text style={styles.suggestionText}>{item}</Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          )}
        </View>
        {/* TOP TABS */}
        <View style={styles.topTabWrapper}>
          <TouchableOpacity
            style={styles.topTab}
            onPress={() => setActiveCategory(1)}
          >
            <Text
              style={[
                styles.topTabText,
                activeCategory === 1 && styles.activeTopTabText,
              ]}
            >
              Pharmacy
            </Text>
            {activeCategory === 1 && <View style={styles.activeUnderline} />}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.topTab}
            onPress={() => setActiveCategory(2)}
          >
            <Text
              style={[
                styles.topTabText,
                activeCategory === 2 && styles.activeTopTabText,
              ]}
            >
              Products
            </Text>
            {activeCategory === 2 && <View style={styles.activeUnderline} />}
          </TouchableOpacity>
        </View>

        {/* Product List */}
        <FlatList
          key={activeCategory}
          data={activeCategory === 1 ? (searchDone ? searchResults : pharmacies) : (searchDone ? searchResults : [])}
          renderItem={({ item }) =>
            activeCategory === 1 ? <PharmacyCard item={item} /> : <ProductCard item={item} />
          }
          keyExtractor={(item, index) =>
            item?.id ? item.id.toString() : index.toString()
          }
          numColumns={activeCategory === 1 ? 1 : 2}
          contentContainerStyle={styles.listPadding}
          columnWrapperStyle={activeCategory === 2 ? styles.columnWrapper : null}

          // 🔥 ADD THESE
          onEndReached={activeCategory === 1 ? loadMore : null}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            loadingMore ? <ActivityIndicator size="small" color="#276D94" /> : null
          }
          ListEmptyComponent={
            activeCategory === 2 && !loading ? (
              <View style={styles.emptyState}>
                <Image
                  source={require('../assets/medicinseseach.jpg')} // 🔹 your custom image
                  style={styles.emptyImage}
                />
                <Text style={styles.emptyText}>Search your product here</Text>
              </View>
            ) : null
          }
        />

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default HomeSearch

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },

  // HEADER
  header: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  backIcon: { width: 20, height: 20 },
  headerTitle: { fontSize: 14, fontWeight: '600', marginLeft: 10 },

  // SEARCH SECTION
  searchContainerOuter: {
    marginTop: 20,
    paddingHorizontal: 16,
    zIndex: 999,
    elevation: 999,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  searchBarContainer: {
    flex: 1,
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    height: 55,
    alignItems: 'center',
    paddingHorizontal: 12,
    backgroundColor: '#fff',
  },
  searchIcon: { width: 20, height: 20, marginRight: 10 },
  searchInput: { flex: 1, color: '#000', fontSize: 15 },
  addButton: {
    backgroundColor: '#276D94',
    width: 55,
    height: 55,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plusIcon: { width: 24, height: 24, tintColor: '#fff' },

  // CATEGORY LIST
  categoryCircle: {
    width: 85,
    height: 85,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    elevation: 3,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  activeCircle: { borderColor: '#0ac49bff' },
  categoryImage: { width: 70, height: 70, resizeMode: 'contain' },

  // PRODUCT LIST
  listPadding: { paddingBottom: 20 },
  columnWrapper: { justifyContent: 'space-between', paddingHorizontal: 16 },

  // PHARMACY CARD
  pharmacyCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    marginHorizontal: 16,
    padding: 10,
    elevation: 2,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  pharmacyImage: {
    width: 90,
    height: 90,
    borderRadius: 10,
    resizeMode: 'cover',
  },
  pharmacyInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  pharmacyName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 3,
  },
  ratingRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  ratingText: {
    fontSize: 12,
    color: '#276D94',
    fontWeight: '500',
  },
  openText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 8,
  },
  categoryText: {
    fontSize: 11,
    color: '#666',
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
  },
  deliveryTime: {
    fontSize: 11,
    color: '#999',
  },
  distance: {
    fontSize: 11,
    color: '#999',
  },
  pharmacyWishlist: {
    padding: 8,
    marginLeft: 4,
  },

  // PRODUCT CARD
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
  productImage: { width: '60%', height: '80%', resizeMode: 'contain' },
  productName: { fontSize: 13, fontWeight: '500', minHeight: 36, marginTop: 6 },
  storeText: { fontSize: 11, color: '#276D94', marginTop: 4, fontWeight: '500' },
  mrpText: { fontSize: 11, color: '#999', marginTop: 4 },
  priceRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  mrpStrike: { fontSize: 11, color: '#999', textDecorationLine: 'line-through', marginRight: 6 },
  priceMain: { fontSize: 13, fontWeight: '700', color: '#000' },

  // ADD TO CART BUTTON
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
  cartButtonText: { color: '#fff', fontSize: 12, fontWeight: '600' },

  // WISHLIST ICON (without absolute)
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
  wishlistIcon: { width: 20, height: 20, },

  // SUGGESTION DROPDOWN
  suggestionDropdown: {
    position: 'absolute',   // ✅ important
    top: 65,
    left: 0,
    right: 0,
    height: 400,
    backgroundColor: '#fff',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#A8C9DA',
    elevation: 10,
    zIndex: 9999,
    overflow: 'hidden',
    shadowOpacity: 0.2,
  },
  suggestionItem: {
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderBottomWidth: 0.5,
    borderBottomColor: '#f1f1f1',
  },
  suggestionText: { fontSize: 14, color: '#000' },
  // TOP TAB STYLE (Pharmacy | Products)
  topTabWrapper: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
    marginBottom: 30,
  },

  topTab: {
    marginRight: 30,
    alignItems: 'center',
  },

  topTabText: {
    fontSize: 14,
    color: '#888',
    paddingBottom: 10,
  },

  activeTopTabText: {
    color: '#000',
    fontWeight: '600',
  },

  activeUnderline: {
    height: 3,
    width: '100%',
    backgroundColor: '#276D94',
    borderRadius: 2,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
  },
  emptyImage: {
    width: 150,
    height: 150,
    resizeMode: 'contain',
    marginBottom: 2,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
});
