import React, { useState, useEffect, useRef,useCallback  } from 'react';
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
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BASE_URL, { S3_BASE_URL } from '../constant/Url';
import AppToast from '../components/AppTost';
import CartBar from '../components/CartBar';

const { width } = Dimensions.get('window');
const DEFAULT_IMAGE = require('../assets/noimage.png');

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

const MedicinesSupplements = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { categoryId, title } = route.params || {};

  const [productCategories, setProductCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const [selectedCategoryTitle, setSelectedCategoryTitle] = useState('');
  const [allProducts, setAllProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [suggestionVisible, setSuggestionVisible] = useState(false);
  const [searchDone, setSearchDone] = useState(false);

  const searchTimeout = useRef(null);
  const categoryScrollRef = useRef(null);

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [addingId, setAddingId] = useState(null);
  const [cartItems, setCartItems] = useState({});
  const [wishlistItems, setWishlistItems] = useState({});
  const [wishlistLoadingId, setWishlistLoadingId] = useState(null);

  // 👇 ADD HERE
  const [toast, setToast] = useState({
    visible: false,
    type: "success",
    title: "",
    message: "",
  });

  const showToast = (type, title, message) => {
    setToast({
      visible: true,
      type,
      title,
      message,
    });
  };


  useEffect(() => {
    navigation.setOptions({ headerShown: false });
    fetchCategories();
    fetchCartItems();
    fetchWishlistItems();// 👈 ADD THIS
  }, []);

  const fetchCategories = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      const res = await axios.get(`${BASE_URL}product-category/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const formatted = res.data?.data?.map(item => ({
        id: item.id,
        title: item.name,
        image: {
          uri: `${S3_BASE_URL}${item.icon_url}`,
        },
      }));

      setProductCategories(formatted || []);
    } catch (e) {
      console.log('Category error:', e);
    }
  };

  useEffect(() => {
    if (!productCategories.length) return;

    const selected = categoryId
      ? productCategories.find(c => c.id === categoryId)
      : productCategories[0];

    if (selected) {
      setActiveCategory(selected.id);
      setSelectedCategoryTitle(selected.title);
    }
  }, [productCategories]);

  useEffect(() => {
    if (!activeCategory) return;

    setAllProducts([]);
    setPage(1);
    setHasMore(true);
    setSearchResults([]);
    setSearchQuery('');
    setSearchDone(false);

    fetchProductsByCategory(activeCategory, 1);
  }, [activeCategory]);

  const categoryWiseProducts = allProducts.filter(
    item => item.category_id === activeCategory,
  );

  // *********************************************************
  useFocusEffect(
  useCallback(() => {
    fetchCartItems();
    fetchWishlistItems();
    if (activeCategory) {
      fetchProductsByCategory(activeCategory, 1);
    }
  }, [activeCategory])
);

  const fetchProductsByCategory = async (categoryId, pageNum = 1) => {
    pageNum === 1 ? setLoading(true) : setLoadingMore(true);

    try {
      const token = await AsyncStorage.getItem('token');

      const res = await axios.get(
        `${BASE_URL}user-products/categories/${categoryId}/products`,
        {
          headers: { Authorization: `Bearer ${token}` },
          params: { page: pageNum, limit: 10 },
        }
      );

      const list = res.data?.data?.products || res.data?.products || res.data?.data || [];


      console.log("product for preception", res);


      const formatted = list.map(item => ({
        id: item.id,
        retailer_product_id: item.retailer_product_id || item.id,
        name: item.product_name,
        composition: item.salt_composition || '',
        companyName: item.brand_name || '',
        mrp: item.mrp || 0,
        price: item.price || 0,
        isStoreOnline: item.retailer?.is_online !== false,
        requiresPrescription: item.requires_prescription || false,
        isLooseAvailable: item.is_loose_available || false,
        image: (() => {
          const imagePaths = normalizeImagePaths(item.product_image);
          const imageUrl = toImageUrl(imagePaths[0]);
          return imageUrl ? { uri: imageUrl } : DEFAULT_IMAGE;
        })(),
        storeName: item.retailer?.shop_name || '',
        category_id: item.product_category || categoryId,
      }));

      pageNum === 1 ? setAllProducts(formatted) : setAllProducts(prev => [...prev, ...formatted]);
      setHasMore(list.length === 10);
      setPage(pageNum);
    } catch (error) {
      console.log('Product fetch error:', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };


  const fetchSuggestions = async (query) => {
    if (!query.trim()) {
      setSuggestions([]);
      setSuggestionVisible(false);
      return;
    }

    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');

      const response = await axios.get(`${BASE_URL}user-search/search-suggestions`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { q: query },
      });

      const suggestionList = response.data?.data?.suggestions || [];
      setSuggestions(suggestionList);
      setSuggestionVisible(true);
    } catch (error) {
      console.log('Suggestion fetch error:', error);
    } finally {
      setLoading(false);
    }
  };


  const fetchProductsBySearch = async (query, pageNum = 1) => {
    pageNum === 1 ? setLoading(true) : setLoadingMore(true);

    try {
      const token = await AsyncStorage.getItem('token');
      const response = await axios.get(`${BASE_URL}user-search/search`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { q: query, page: pageNum, limit: 10 },
      });

      const results = response.data?.data?.results?.data || [];
      const type = response.data?.data?.results?.type;

      let formattedSearch = results.map(prod => ({
        id: prod.product_id,
        retailer_product_id: prod.retailer_product_id || prod.product_id,
        name: prod.product_name,
        composition: prod.salt_composition || '',
        companyName: prod.brand_name || '',
        mrp: prod.mrp || 0,
        price: prod.price || 0,
        isStoreOnline: (prod.retailer?.is_online ?? prod.is_online) !== false,
        image: (() => {
          const imagePaths = normalizeImagePaths(prod.product_image);
          const imageUrl = toImageUrl(imagePaths[0]);
          return imageUrl ? { uri: imageUrl } : DEFAULT_IMAGE;
        })(),
        storeName: prod.shop_name || '',
        category_id: prod.product_category || null,
      }));

      // If page 1, replace. If more, append.
      setSearchResults(pageNum === 1 ? formattedSearch : [...searchResults, ...formattedSearch]);

    } catch (error) {
      console.log('Search error:', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };


  const handleSearchChange = text => {
    setSearchQuery(text);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);

    if (text.trim().length > 0) {
      setSuggestionVisible(true);

      searchTimeout.current = setTimeout(() => {
        fetchSuggestions(text);
        fetchProductsBySearch(text);
        setSearchDone(true);
      }, 400);
    } else {
      setSuggestionVisible(false);
      setSuggestions([]);
      setSearchResults([]);
      setSearchDone(false);
    }
  };

  const handleSuggestionClick = (name) => {
    setSearchQuery(name);
    setSuggestions([]);
    setSuggestionVisible(false);
    setSearchDone(true);
    setAllProducts([]);
    fetchProductsBySearch(name);
  };

  const handleAddToCart = async (item) => {
    if (item.isStoreOnline === false) {
      showToast("warning", "Store Offline", "Store is offline. Add to cart is unavailable.");
      return;
    }

    try {
      setAddingId(String(item.id));

      const token = await AsyncStorage.getItem('token');

      const response = await axios.post(
        `${BASE_URL}user-cart/cart`,
        {
          retailer_product_id: item.retailer_product_id,
          quantity: 1,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      console.log("Frontend ID:", item.id);
      console.log("Retailer Product ID:", item.retailer_product_id);

      if (!response.data?.success) {
        showToast(
          "warning",
          "Out of Stock",
          response.data.message || "Insufficient stock"
        );
        return;
      }

      // ✅ Success
      const cartData = response.data.data;

      setCartItems(prev => ({
        ...prev,
        [String(item.retailer_product_id)]: {
          cart_item_id: cartData.cart_item_id,
          quantity: cartData.quantity,
          unit_price: Number(item.price || 0),
        }
      }));

      showToast(
        "success",
        "Success",
        "Added to cart"
      );

    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Failed to add product";

      // 👇 Show warning if stock issue
      if (message.toLowerCase().includes("stock")) {
        showToast(
          "warning",
          "Out of Stock",
          message
        );
      } else {
        showToast(
          "error",
          "Error",
          message
        );
      }
    } finally {
      setAddingId(null);
    }
  };

  const handleRemoveFromCart = async (item) => {
    try {
      setAddingId(String(item.id));

      const token = await AsyncStorage.getItem('token');
      const cartItemId = cartItems[String(item.retailer_product_id)]?.cart_item_id;

      await axios.delete(
        `${BASE_URL}user-cart/cart/item/${cartItemId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setCartItems(prev => {
        const updated = { ...prev };
        delete updated[String(item.retailer_product_id)];
        return updated;
      });

    } catch (error) {
      console.log("Remove Error:", error.response?.data || error.message);
    } finally {
      setAddingId(null);
    }
  };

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
        const pid = item.product_id ?? item.product?.id ?? item.product?.product_id ?? item.product?.product_id;
        if (pid !== undefined && pid !== null) {
          cartMap[String(pid)] = {
            cart_item_id: item.id,
            quantity: item.quantity,
            unit_price: Number(item.price || item.product?.price || 0),
          };
        }
        // also map by product object id if nested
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
      console.log("Fetch Cart Error:", error.response?.data || error.message);
    }
  };


  const addToWishlist = async (productId) => {
    try {
      const token = await AsyncStorage.getItem("token");

      const response = await axios.post(
        `${BASE_URL}user-saved-products/`,
        {
          retailer_product_id: productId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      return response.data.data; // return wishlist object
    } catch (error) {
      console.log("Add Wishlist Error:", error.response?.data || error.message);
    }
  };
  const removeFromWishlist = async (id) => {
    try {
      const token = await AsyncStorage.getItem("token");

      const response = await axios.delete(
        `${BASE_URL}user-saved-products/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Wishlist Removed:", response.data);
    } catch (error) {
      console.log("Remove Wishlist Error:", error.response?.data || error.message);
    }
  };

  const handleWishlist = async (item) => {
    // ⭐ CHANGE
    const existing = wishlistItems[item.retailer_product_id];

    try {
      setWishlistLoadingId(item.id);

      if (existing) {
        await removeFromWishlist(existing.wishlist_id);

        setWishlistItems(prev => {
          const updated = { ...prev };
          delete updated[item.retailer_product_id];
          return updated;
        });

        showToast("success", "Removed", "Removed from wishlist");
      } else {
        // ⭐ CHANGE
        const res = await addToWishlist(item.retailer_product_id);

        if (!res) return;

        // ⭐ CHANGE
        setWishlistItems(prev => ({
          ...prev,
          [item.retailer_product_id]: {
            wishlist_id: res.id
          }
        }));

        showToast("success", "Added", "Added to wishlist");
      }

    } catch (error) {
      console.log("Wishlist Error:", error);
    } finally {
      setWishlistLoadingId(null);
    }
  };


  const fetchWishlistItems = async () => {
    try {
      const token = await AsyncStorage.getItem("token");

      const response = await axios.get(
        `${BASE_URL}user-saved-products/`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      console.log("Wishlist API:", response.data);

      // ✅ Correct array path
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

  const ProductCard = ({ item }) => {
    const isAdded = !!cartItems[String(item.retailer_product_id)];
    const isStoreOffline = item.isStoreOnline === false;
    const disableCartButton = addingId === String(item.id) || (!isAdded && isStoreOffline);

    return (
      <View style={styles.medicincard}>
        {/* ❤️ Wishlist Toggle */}
        <View style={styles.topRow}>

          {/* LEFT SIDE (Prescription + Loose) */}
          <View style={{ flexDirection: 'row', gap: 5 }}>

            {item.requiresPrescription && (
              <View style={styles.prescriptionContainer}>
                <Image
                  source={require('../assets/rx2.png')}
                  style={styles.prescriptionIcon}
                />
              </View>
            )}

            {item.isLooseAvailable && (
              <View style={styles.prescriptionContainer}>
                <Image
                  source={require('../assets/drugs.png')} // 👈 add your loose icon
                  style={styles.prescriptionIcon}
                />
              </View>
            )}

          </View>

          {/* RIGHT: Wishlist */}
          <TouchableOpacity
            onPress={() => handleWishlist(item)}
            style={styles.wishlistIconContainer}
          >
            <Image
              source={
                wishlistItems[item.retailer_product_id]
                  ? require('../assets/Wishlist_field.png')
                  : require('../assets/wishlist.png')
              }
              style={styles.wishlistIcon}
            />
          </TouchableOpacity>

        </View>

        <TouchableOpacity
          style={styles.imageSection}
          onPress={() =>
            navigation.navigate("ProductDetails", {
              productId: item.retailer_product_id
            })
          }
        >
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
          style={[
            styles.cartButton,
            isAdded && { backgroundColor: "#034664" },
            !isAdded && isStoreOffline && styles.cartButtonDisabled,
          ]}
          onPress={() =>
            isAdded
              ? handleRemoveFromCart(item)
              : handleAddToCart(item)
          }
          disabled={disableCartButton}
        >
          {addingId === String(item.id) ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.cartButtonText}>
              {isAdded ? 'In Cart' : isStoreOffline ? 'Store Offline' : 'Add To Cart'}
            </Text>
          )}
        </TouchableOpacity>

      </View>
    );
  };


  const EmptyState = () => (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 50 }}>
      <Image source={require('../assets/noitem.png')} style={{ width: 150, height: 150, resizeMode: 'contain' }} />
      <Text style={{ marginTop: 20, fontSize: 16, color: '#999' }}>
        No products found in this category
      </Text>
    </View>
  );

  return (
    <>
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {/* 1. Header Section */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Image source={require('../assets/back.png')} style={styles.backIcon} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{(selectedCategoryTitle || title)?.replace('\n', ' ')}</Text>
          </View>

          {/* 2. Search Bar Section */}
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
                  autoCorrect={false}
                />
                {loading && <ActivityIndicator size="small" color="#276D94" />}
              </View>

              {/* + ICON ON THE RIGHT */}
              {/* <TouchableOpacity
                style={styles.addButton}
                onPress={() => console.log('Add button pressed')} // placeholder
              >
                <Image source={require('../assets/plus.png')} style={styles.plusIcon} />
              </TouchableOpacity> */}
            </View>

            {suggestionVisible && (
              <View style={styles.suggestionDropdown}>
                <FlatList
                  data={suggestions}
                  keyExtractor={(item, index) => index.toString()}
                  keyboardShouldPersistTaps="always"
                  renderItem={({ item }) => (
                    <TouchableOpacity style={styles.suggestionItem} onPress={() => handleSuggestionClick(item)}>
                      <Text style={styles.suggestionText}>{item}</Text>
                    </TouchableOpacity>
                  )}
                />
              </View>
            )}
          </View>

          {/* 3. CATEGORY LIST SECTION */}
          <View style={{ height: 100, marginVertical: 10, zIndex: 10 }}>
            <FlatList
              ref={categoryScrollRef}
              data={productCategories}
              horizontal
              keyExtractor={item => `cat-${item.id}`}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, alignItems: 'center' }}
              renderItem={({ item }) => {
                const isActive = item.id === activeCategory;
                return (
                  <TouchableOpacity
                    onPress={() => {
                      setActiveCategory(item.id);
                      setSelectedCategoryTitle(item.title);
                    }}
                    style={[styles.categoryCircle, isActive && styles.activeCircle]}
                  >
                    <Image source={item.image} style={styles.categoryImage} resizeMode="contain" />
                  </TouchableOpacity>
                );
              }}
              ItemSeparatorComponent={() => <View style={{ width: 15 }} />}
            />
          </View>

          {/* 4. MAIN PRODUCT LIST */}
          {searchResults.length > 0 || categoryWiseProducts.length > 0 ? (
            <FlatList
              data={searchDone ? searchResults : categoryWiseProducts}
              renderItem={({ item }) => <ProductCard item={item} />}
              keyExtractor={(item, index) => `prod-${item.id}-${index}`}
              numColumns={2}
              showsVerticalScrollIndicator={false}
              onEndReached={() => {
                if (!loadingMore && hasMore && !searchDone) fetchProductsByCategory(activeCategory, page + 1);
              }}
              onEndReachedThreshold={0.5}
              ListFooterComponent={loadingMore ? <ActivityIndicator size="small" color="#276D94" style={{ margin: 10 }} /> : null}
              contentContainerStyle={styles.listPadding}
              columnWrapperStyle={styles.columnWrapper}
            />
          ) : (
            !loading && <EmptyState />
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
      <CartBar
        cartItems={cartItems}
        products={allProducts}
        searchResults={searchResults}
      />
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

export default MedicinesSupplements;



// --- Keep your existing styles unchanged ---

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  backIcon: { width: 20, height: 20 },
  headerTitle: { fontSize: 14, fontWeight: '600', marginLeft: 10 },
  // SEARCH SECTION STYLES
  searchContainerOuter: {
    paddingHorizontal: 16,
    zIndex: 999, // Crucial for iOS
    elevation: 999, // Crucial for Android
    position: 'relative',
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
  // DROPDOWN STYLES
  suggestionDropdown: {
    position: 'absolute',
    top: 60, // Sits right below the search bar
    left: 16,
    right: 16,
    // width: width * -2,
    height: 400,
    backgroundColor: '#fff',
    borderRadius: 15,
    // maxHeight: 300,
    borderWidth: 1,
    borderColor: '#A8C9DA',
    elevation: 1000, // Higher than any other element
    zIndex: 999,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    overflow: 'hidden',
  },
  suggestionItem: {
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderBottomWidth: 0.5,
    borderBottomColor: '#f1f1f1',
  },
  suggestionText: { fontSize: 14, color: '#000' },
  // LIST STYLES
  listHeaderContainer: { marginTop: 20, marginBottom: 10 },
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
  listPadding: { paddingBottom: 100 },
  columnWrapper: { justifyContent: 'space-between', paddingHorizontal: 16 },
  medicincard: {
    backgroundColor: '#F2F2F2',
    width: '48%',
    borderRadius: 20,
    marginBottom: 15,
    padding: 10,
    elevation: 2,
    justifyContent: 'space-between',
  },
  productImage: { width: '80%', height: "80%", resizeMode: 'contain' },
  productName: { fontSize: 13, fontWeight: '500', minHeight: 36, marginTop: 10, },
  priceText: { fontSize: 11, color: '#999', marginTop: 2 },
  mrpText: {
    fontSize: 11,
    color: '#999',
    // textDecorationLine: 'line-through',
    marginTop: 4,
  },

  imageSection: {
    alignItems: 'center',
    justifyContent: 'center',
    // Pulls image up slightly to account for wishlist icon space
  },
  whiteImageContainer: {
    backgroundColor: '#fff',
    width: '100%',
    height: 90, // Fixed height for consistency
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    // Optional: add a very subtle shadow if it looks too flat
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  storeText: {
    fontSize: 11,
    color: '#276D94',
    marginTop: 4,
    fontWeight: '500',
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
  cartButtonDisabled: {
    backgroundColor: '#9FB1BD',
  },
  cartButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between', // 👈 key change
    alignItems: 'center',
    marginBottom: 5,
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
  prescriptionContainer: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 1,
  },
  prescriptionIcon: {
    width: 18,
    height: 18,
    resizeMode: 'contain',
  },
  placeholderLeft: {
    width: 30,
    height: 30,
  },
});
