import {
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  TouchableOpacity,
  Dimensions,
  Animated,
  ImageBackground,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import React, { useRef, useState, useEffect } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { ScrollView } from 'react-native-gesture-handler';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BASE_URL, { S3_BASE_URL } from '../constant/Url';
import { useFocusEffect } from '@react-navigation/native';
import { io } from "socket.io-client";
import { launchImageLibrary } from 'react-native-image-picker';
import { requestGalleryPermissionStatus } from '../components/Permission';
import HealthAIChatModal from '../components/HealthAIChatModal';


const { width } = Dimensions.get('window');

const TESTIMONIALS = [
  {
    id: '1',
    userName: 'Archana Das',
    title: 'Excellent service and great experience',
    feedback:
      '“Really happy with the quality and support. The team was responsive, and the product exceeded my expectations. Highly recommended!”',
  },
  {
    id: '2',
    userName: 'Archana Das',
    title: 'Excellent service and great experience',
    feedback:
      '“Really happy with the quality and support. The team was responsive, and the product exceeded my expectations. Highly recommended!”',
  },
];

const Home = ({ navigation }) => {
  const scrollX = useRef(new Animated.Value(0)).current;
  const middleScrollX = useRef(new Animated.Value(0)).current;
  const [activeCategory, setActiveCategory] = useState(null);
  const [categories, setCategories] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [cartItems, setCartItems] = useState({});
  const [addingId, setAddingId] = useState(null);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [notificationCount, setNotificationCount] = useState(0);
  const [isUploaded, setIsUploaded] = useState(false);
  const [prescriptionUrl, setPrescriptionUrl] = useState(null);
  const [defaultAddress, setDefaultAddress] = useState(null);
  const [homeData, setHomeData] = useState(null);
  const [loading, setLoading] = useState(false);
  const bannerRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [toast, setToast] = useState({ visible: false, type: 'success', title: '', message: '', });


  const showToast = (type, title, message) => {
    setToast({
      visible: true,
      type,
      title,
      message,
    });
  };
  useEffect(() => {
    if (toast.visible) {
      const timer = setTimeout(() => {
        setToast(prev => ({ ...prev, visible: false }));
      }, 2500);

      return () => clearTimeout(timer);
    }
  }, [toast.visible]);
  // ***************************************************************
  const skincareItems = homeData?.categories?.skincare || [];
  const skincareScrollRange = Math.max(
    (width - 32) * (skincareItems.length - 1),
    1
  );
  // ******************************************************

  const fetchHomeData = async () => {
    try {
      setLoading(true);

      const token = await AsyncStorage.getItem('token');

      const response = await axios.get(
        `${BASE_URL}user/home`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("✅ HOME API:", response.data);

      setHomeData(response.data?.data);

    } catch (error) {
      console.log("❌ Home API Error:", error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };
  // ******************************************************
  useEffect(() => {
    if (!homeData?.banners?.length) return;

    const interval = setInterval(() => {
      let nextIndex = currentIndex + 1;

      if (nextIndex >= homeData.banners.length) {
        nextIndex = 0;
      }

      bannerRef.current?.scrollTo({
        x: nextIndex * (width - 32),
        animated: true,
      });

      setCurrentIndex(nextIndex);
    }, 2000); // ⏱ 2 seconds

    return () => clearInterval(interval);
  }, [currentIndex, homeData]);

  // *******************************************

  const fetchDefaultAddress = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      const response = await axios.get(
        `${BASE_URL}user-address/address`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log("Home page address", response);


      const addressList = response.data?.data || [];

      // Prefer default, then Home type, then first available address.
      const defaultAddr = addressList.find(item => item.is_default === true || item.is_default === 1);
      const homeAddr = addressList.find(
        item => String(item.address_type || '').toLowerCase() === 'home'
      );
      const fallbackAddr = defaultAddr || homeAddr || addressList[0] || null;

      setDefaultAddress(fallbackAddr);

    } catch (error) {
      console.log(
        "❌ Address fetch error:",
        error.response?.data || error.message
      );
    }
  };
  // *********************************************

  const fetchCategories = async () => {
    console.log("HYYYY");
    try {
      const token = await AsyncStorage.getItem('token');

      if (!token) {
        console.log('❌ No token found');
        return;
      }

      const response = await axios.get(`${BASE_URL}product-category/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },

      });

      // ✅ CONSOLE CATEGORY ARRAY
      console.log("✅ CATEGORY DATA:", response.data?.data);
      const data = response.data?.data || [];

      const formatted = data.map(item => ({
        id: item.id,
        title: item.name,
        image: {
          uri: `${S3_BASE_URL}${item.icon_url}`,
        },
      }));

      setCategories(formatted);
    } catch (error) {
      console.log(
        '❌ Category fetch error:',
        error.response?.data || error.message,
      );
    }
  };
  // ***************************************************

  useEffect(() => {
    fetchHomeData();
    fetchCategories();
    fetchDefaultAddress();
    fetchCartItems();
    fetchUnreadNotificationCount();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      fetchCartCount();
      fetchCartItems();
      fetchWishlistCount();
      fetchUnreadNotificationCount();
      fetchDefaultAddress();
    }, [])
  );
  // *******************************************************************

  const handleUploadPrescription = async () => {
    const permissionStatus = await requestGalleryPermissionStatus();

    if (permissionStatus !== 'granted') {
      if (permissionStatus === 'blocked') {
        Alert.alert(
          'Permission Blocked',
          'Please enable gallery permission from settings to upload prescription.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Open Settings',
              onPress: () => {
                Linking.openSettings().catch(() => {
                  showToast('error', 'Error', 'Unable to open settings');
                });
              },
            },
          ],
        );
      } else {
        showToast(
          'warning',
          'Permission Required',
          'Please allow gallery permission to upload prescription',
        );
      }
      return;
    }

    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.7,
      },
      (response) => {
        if (response.didCancel) return;
        if (response.errorCode) return;

        const image = response.assets[0];

        setSelectedImage(image);   // ✅ just store image
        setIsUploaded(true);       // optional UI change
      }
    );
  };

  const handleSavePrescription = async () => {
    try {
      if (!selectedImage) {
        showToast('warning', 'Warning', 'Please upload prescription image');
        return;
      }

      setSaving(true);

      const token = await AsyncStorage.getItem('token');

      const formData = new FormData();

      formData.append('prescription', {
        uri: selectedImage.uri,
        type: selectedImage.type,
        name: selectedImage.fileName || 'prescription.jpg',
      });

      formData.append('description', description);

      const res = await axios.post(
        `${BASE_URL}user/upload-prescription`, // ✅ SAME API
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (res.data?.success) {
        console.log("saved prescription Url", res.data?.data?.prescription_url);
        console.log("FULL RESPONSE OF PRESCEPRION 👉", res.data);
        showToast('success', 'Success', 'Prescription saved successfully');
        setIsUploaded(false);
        setSelectedImage(null);
        setDescription('');
      }

    } catch (error) {
      console.log(error);
      showToast('error', 'Error', 'Failed to save prescription');
    } finally {
      setSaving(false);
    }
  };

  // @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@

  const fetchWishlistCount = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      const response = await axios.get(
        `${BASE_URL}user-saved-products/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Wishlist Count API:", response.data);

      const totalWishlist = response.data?.data?.count ?? 0;

      setWishlistCount(totalWishlist);

    } catch (error) {
      console.log(
        '❌ Wishlist count error:',
        error.response?.data || error.message,
      );
    }
  };

  const fetchUnreadNotificationCount = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('token');
      const token = storedToken ? storedToken.replace(/"/g, '').trim() : '';

      if (!token) {
        setNotificationCount(0);
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const countRequests = [
        () => axios.get(`${BASE_URL}notification/unread-count`, { headers }),
        () => axios.get(`${BASE_URL}notification/count/unread`, { headers }),
      ];

      for (const request of countRequests) {
        try {
          const response = await request();
          const data = response?.data?.data || {};

          const countCandidates = [
            data?.unread_count,
            data?.unreadCount,
            data?.total_unread,
            data?.totalUnread,
          ];

          const validCount = countCandidates.find(value => Number.isFinite(Number(value)));

          if (validCount !== undefined) {
            setNotificationCount(Math.max(0, Number(validCount)));
            return;
          }
        } catch (error) {
          continue;
        }
      }

      let currentPage = 1;
      let totalPages = 1;
      let unreadTotal = 0;

      while (currentPage <= totalPages) {
        const response = await axios.get(`${BASE_URL}notification/`, {
          headers,
          params: {
            page: currentPage,
            limit: 100,
            t: Date.now(),
          },
        });

        const data = response?.data?.data || {};
        const notifications = Array.isArray(data?.notifications) ? data.notifications : [];

        unreadTotal += notifications.filter(item => !item?.is_read).length;
        totalPages = Number(data?.totalPages) || 1;
        currentPage += 1;
      }

      setNotificationCount(unreadTotal);
    } catch (error) {
      console.log(
        '❌ Notification unread count error:',
        error.response?.data || error.message,
      );
      setNotificationCount(0);
    }
  };

  // ##########################################################################


  // ✅ ADDED FUNCTION
  const fetchCartCount = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      const response = await axios.get(
        `${BASE_URL}user-cart/cart/count`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Cart Count API:", response.data);

      // ✅ FIXED HERE
      const totalCount = response.data?.data?.total_items ?? 0;

      setCartCount(totalCount);

    } catch (error) {
      console.log(
        '❌ Cart count error:',
        error.response?.data || error.message,
      );
    }
  };

  const fetchCartItems = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      const response = await axios.get(
        `${BASE_URL}user-cart/cart`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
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
      console.log(
        '❌ Cart items fetch error:',
        error.response?.data || error.message,
      );
    }
  };

  // ******************************************************************

  const addToCart = async (retailerProductId) => {
    try {
      if (!retailerProductId) return;
      setAddingId(String(retailerProductId));

      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      const response = await axios.post(
        `${BASE_URL}user-cart/cart`,
        {
          retailer_product_id: retailerProductId,
          quantity: 1, // you can change dynamically later
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("✅ Added to cart:", response.data);

      // 🔥 IMPORTANT — refresh badge instantly
      fetchCartCount();
      fetchCartItems();

    } catch (error) {
      console.log(
        "❌ Add to cart error:",
        error.response?.data || error.message
      );
    } finally {
      setAddingId(null);
    }
  };

  //   useEffect(() => {
  //   let socket;

  //   const connectSocket = async () => {
  //     try {
  //       const rawToken = await AsyncStorage.getItem("token");
  //       if (!rawToken) return;

  //       const cleanToken = rawToken.replace(/"/g, "").trim();

  //       socket = io("https://server.helomed.app", {
  //         transports: ["websocket"],
  //         auth: {
  //           token: cleanToken,
  //         },
  //         reconnection: true,
  //         reconnectionDelay: 1000,
  //       });

  //       socket.on("connect", () => {
  //         console.log("✅ User joined socket room from HOME:", socket.id);
  //       });

  //       socket.on("order_placed", (payload) => {
  //         console.log("📦 Order placed event:", payload);
  //       });

  //       socket.on("order_status_updated", (payload) => {
  //         console.log("📊 Order status updated:", payload);
  //       });

  //       socket.on("payment_status_updated", (payload) => {
  //         console.log("💳 Payment updated:", payload);
  //       });

  //       socket.on("connect_error", (err) => {
  //         console.log("❌ Socket error:", err.message);
  //       });

  //     } catch (error) {
  //       console.log("Socket setup error:", error);
  //     }
  //   };

  //   connectSocket();

  //   return () => {
  //     if (socket) {
  //       socket.disconnect();
  //       console.log("🔌 Socket disconnected from HOME");
  //     }
  //   };
  // }, []);

  const addressText = defaultAddress
    ? defaultAddress?.full_address || 'Home Address'
    : 'Fetching Address...';

  const shortAddress =
    addressText && addressText.length > 20
      ? `${addressText.slice(0, 20)}....`
      : addressText;

  const testimonialsData =
    homeData?.feedbacks?.length > 0 ? homeData.feedbacks : TESTIMONIALS;

  return (
    <>
      <ScrollView
        style={{ flex: 1, backgroundColor: '#fff' }}
        showsVerticalScrollIndicator={false}
      >
        {/* ===== Gradient TOP PART ONLY ===== */}
        <LinearGradient colors={['#E2F8FB', '#AAD4DB']} style={styles.container}>
          {/* ===== Header ===== */}
          <View style={styles.header}>
            <View style={{ marginTop: 2 }}>
              <View style={styles.locationRow}>
                <Image
                  source={require('../assets/location.png')}
                  style={styles.locationIcon}
                />

                {/* 🔥 NEW INLINE TEXT */}
                <Text style={styles.locationText}>
                  Home{'\n'}
                  {shortAddress}
                </Text>
              </View>
            </View>

            <View style={styles.headerIcons}>
              <View style={styles.iconWrapper}>
                <View style={styles.iconBox}>
                  <TouchableOpacity
                    onPress={() => {
                      setNotificationCount(0);
                      navigation.navigate('Notification');
                    }}
                  >
                    <Image
                      source={require('../assets/bell.png')}
                      style={styles.icon}
                    />
                  </TouchableOpacity>
                </View>
                {notificationCount > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {notificationCount > 99 ? '99+' : notificationCount}
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.iconWrapper}>
                <TouchableOpacity onPress={() => navigation.navigate('cart')}>
                  <View style={styles.iconBox}>
                    <Image
                      source={require('../assets/cart.png')}
                      style={styles.icon}
                    />
                  </View>
                </TouchableOpacity>
                {/* ✅ SHOW BADGE ONLY IF CART HAS ITEMS */}
                {cartCount > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{cartCount}</Text>
                  </View>
                )}
              </View>
              <View style={styles.iconWrapper}>
                <View style={styles.iconBox}>
                  <TouchableOpacity
                    onPress={() => navigation.navigate('Wishlist')}
                  >
                    <Image
                      source={require('../assets/wishlist_icon.png')}
                      style={styles.wishlisticon} resizeMode='contain'
                    />
                  </TouchableOpacity>
                </View>
                {wishlistCount > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{wishlistCount}</Text>
                  </View>
                )}
              </View>
            </View>
          </View>
          {/* ===== Search ===== */}
          <TouchableOpacity
            style={styles.searchBox}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('Search_Page')}
          >
            <Image
              source={require('../assets/search.png')}
              style={styles.searchIcon}
            />
            <Text style={{ color: '#8E8E8E', fontSize: 14 }}>
              Find medicines and pharmacy stores...
            </Text>
          </TouchableOpacity>


          {/* ===== Banner Slider ===== */}
          <Animated.ScrollView
            ref={bannerRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            snapToInterval={width - 32}
            decelerationRate="fast"
            scrollEventThrottle={16}
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { x: scrollX } } }],
              { useNativeDriver: false },
            )}
          >
            {homeData?.banners?.map((item, index) => (
              <View key={index} style={styles.saleCard}>
                <Image
                  source={{
                    uri: `${S3_BASE_URL}${item.banner_image}`
                  }}
                  style={styles.saleImage}
                />
              </View>
            ))}
          </Animated.ScrollView>

          {/* ===== Sliding Bar Indicator ===== */}
          <View style={styles.sliderTrack}>
            <Animated.View
              style={[
                styles.sliderThumb,
                {
                  transform: [
                    {
                      translateX: scrollX.interpolate({
                        inputRange: [0, (width - 32) * ((homeData?.banners?.length || 1) - 1)],
                        outputRange: [0, 40],
                        extrapolate: 'clamp',
                      }),
                    },
                  ],
                },
              ]}
            />
          </View>

          {/* ===== Upload Card ===== */}
          <View style={styles.uploadCard}>
            <View style={styles.uploadLeft}>
              <Image
                source={require('../assets/rx.png')}
                style={styles.uploadIcon}
              />
              <View>
                <Text style={styles.uploadTitle}>Upload your prescription</Text>
                <Text style={styles.uploadSub}>to track your helth record</Text>
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.uploadBtn,
                isUploaded && { borderColor: '#2e7d32' }
              ]}
              onPress={handleUploadPrescription}
            >
              <Image
                source={require('../assets/upload.png')}
                style={[
                  styles.uploadBtnIcon,
                  isUploaded && { tintColor: '#2e7d32' } // ✅ make icon green
                ]}
              />
              <Text
                style={[
                  styles.uploadBtnText,
                  isUploaded && { color: '#2e7d32' }
                ]}
              >
                {isUploaded ? 'Uploaded' : 'Upload'}
              </Text>
            </TouchableOpacity>
          </View>
          {/* 🔹 Prescription Description Section */}
          {isUploaded && (
          <View style={styles.prescriptionBox}>
            <Text style={styles.prescriptionTitle}>
              Add Prescription Details
            </Text>

            <TextInput
              placeholder="Enter description..."
              placeholderTextColor="#999"
              value={description}
              onChangeText={setDescription}
              multiline
              editable={true}
              style={styles.prescriptionInput}
            />

            <TouchableOpacity
              style={[
                styles.saveBtn,
                (!isUploaded || saving) && { backgroundColor: '#999' }
              ]}
              disabled={!isUploaded || saving}
              onPress={handleSavePrescription}
            >
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.saveBtnText}>Save</Text>
              )}
            </TouchableOpacity>
          </View>
          )}
        </LinearGradient>

        {/* ===== Rest of page content goes here (NON gradient) ===== */}

        <View style={styles.selfCareWrapper}>
          <View style={styles.selfCareHeader}>
            <Text style={styles.selfCareTitle}>Self Care </Text>
            <Text style={styles.selfCareOffer}>Up to 50% off </Text>
          </View>

          <View style={styles.categoryGrid}>
            {categories.map(item => (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.8}
                style={[
                  styles.categoryCard,
                  activeCategory == item.id && styles.activeCategoryCard,
                ]}
                onPress={() => {
                  setActiveCategory(item.id);

                  navigation.navigate('medicine_category', {
                    categoryId: item.id,
                    title: item.title,
                    categories: categories, // 🔥 pass dynamic categories
                  });
                }}
              >
                <Image
                  source={item.image}
                  style={styles.categoryImage}
                  resizeMode="contain"
                />
                <Text style={styles.categoryText}>{item.title}</Text>
              </TouchableOpacity>
            ))}
          </View>

        </View>
        <Animated.ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          snapToInterval={width - 32}
          snapToAlignment="start"
          decelerationRate="fast"
          scrollEventThrottle={16}
          contentContainerStyle={{ paddingHorizontal: 16 }}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: middleScrollX } } }],
            { useNativeDriver: false },
          )}
        >
          {skincareItems.map((item, index) => (
            <View key={index} style={styles.promoCard}>
              {/* LEFT SIDE */}
              <View style={styles.promoLeft}>
                <Image
                  source={{
                    uri: item.image
                      ? `${S3_BASE_URL}${item.image}`
                      : 'https://via.placeholder.com/100',
                  }}
                  style={styles.promoImage}
                  resizeMode="contain"
                />
              </View>

              {/* RIGHT SIDE */}
              <View style={styles.promoRight}>
                <Text style={styles.promoText}>
                  Treat your{'\n'}skin to gentle{'\n'}care
                </Text>

                <TouchableOpacity
                  key={item.id}
                  style={styles.promoButton}
                  onPress={() => {
                    navigation.navigate('ViewProductbyStore', {
                      product: item,
                      masterProductId:
                        item?.id || item?.master_product_id || item?.product_id,
                    });
                  }}
                >
                  <Text style={styles.promoButtonText}>Order now</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </Animated.ScrollView>
        <View style={styles.sliderTrack}>
          <Animated.View
            style={[
              styles.sliderThumb,
              {
                transform: [
                  {
                    translateX: middleScrollX.interpolate({
                      inputRange: [0, skincareScrollRange],
                      outputRange: [0, 40],
                      extrapolate: 'clamp',
                    }),
                  },
                ],
              },
            ]}
          />
        </View>

        {/* Hair Product */}
        {/* ********************* */}
        <View style={{ backgroundColor: '#ffc0cb', borderRadius: 25 }}>
          <View style={styles.hairSection}>
            {/* Header */}
            <View style={styles.hairHeader}>
              <Text style={styles.hairTitle}>
                Explore our hair-care products{' '}
                <Text style={styles.offerText}>Up to 40% off</Text>
              </Text>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('Haircareviewall', {
                    data: homeData?.categories?.haircare || [],
                  })
                }
              >
                <Text style={styles.viewAll}>View all</Text>
              </TouchableOpacity>
            </View>

            {/* Grid */}
            <View style={styles.productGrid}>
              {(homeData?.categories?.haircare || []).slice(0, 6).map(item => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.productCard}
                  activeOpacity={0.85}
                  onPress={() =>
                    navigation.navigate('ViewProductbyStore', {
                      product: item,
                      masterProductId:
                        item?.id || item?.master_product_id || item?.product_id,
                    })
                  }
                >
                  <View style={styles.hairProductImageWrap}>
                    <Image
                      source={{
                        uri: item.image
                          ? `${S3_BASE_URL}${item.image}`
                          : 'https://via.placeholder.com/100',
                      }}
                      style={styles.productImage}
                    />
                  </View>
                  <Text numberOfLines={2} style={styles.productName}>
                    {item.product_name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* best picks section */}
        <View style={styles.bestPickSection}>
          <View style={styles.bestPickHeader}>
            <Text style={styles.bestPickTitle}>Best picks for you</Text>
            <TouchableOpacity
              disabled={!homeData?.most_ordered}
              onPress={() =>
                navigation.navigate('bestpics', {
                  title: 'Best picks for you',
                  data: homeData?.most_ordered || [],
                })
              }
            >
              <Text style={styles.viewAll}>View all</Text>
            </TouchableOpacity>
          </View>

          {/* Horizontal list */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16 }}
          >
            {homeData?.most_ordered?.map(item => {
              const discountPercent = item.discount_percentage || 0;
              const productKey = String(item.product_id);
              const isAdded = !!cartItems[productKey];

              return (
                <View key={item.product_id} style={styles.bestPickCard}>

                  {discountPercent > 0 && (
                    <View style={styles.badgeWrapper}>
                      <ImageBackground
                        source={require('../assets/quantity.png')}
                        style={styles.discountBackgroundImage}
                        resizeMode="contain"
                      >
                        <Text style={styles.discountTextTop}>
                          {discountPercent}%
                        </Text>
                        <Text style={styles.discountTextBottom}>Off</Text>
                      </ImageBackground>
                    </View>
                  )}

                  <Image
                    source={{
                      uri: item.image
                        ? `${S3_BASE_URL}${item.image}`
                        : 'https://via.placeholder.com/100',
                    }}
                    style={styles.bestPickImage}
                  />

                  <Text numberOfLines={1} ellipsizeMode="tail" style={styles.bestPickName}>
                    {item.name}
                  </Text>

                  <Text style={styles.bestPickMrp}>
                    {item.mrp ? `₹ ${item.mrp}` : ' '}
                  </Text>
                  <Text style={styles.bestPickPrice}>₹ {item.price}</Text>

                  <TouchableOpacity
                    style={[styles.addBtn, isAdded && styles.inCartBtn]}
                    onPress={() =>
                      isAdded
                        ? navigation.navigate('cart')
                        : addToCart(item.product_id)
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
          </ScrollView>
        </View>
        {/* Article section  */}
        {/* ************************* */}

        <View style={styles.articleSection}>
          {/* Header */}
          <View style={styles.articleHeader}>
            <View>
              <Text style={styles.articleTitle}>Health articles</Text>
              <Text style={styles.articleSubTitle}>
                Stay informed with health advice
              </Text>
            </View>
            <TouchableOpacity onPress={() =>
              navigation.navigate('Helth_Articles', {
                title: 'Helth Articles',
                data: homeData?.articles || [],
              })
            }>
              <Text style={styles.viewAllText}>View all</Text>
            </TouchableOpacity>
          </View>

          {/* Horizontal Scroll List */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 15 }}
          >
            {homeData?.articles?.map(item => (
              <View key={item.id} style={styles.articleCard}>
                <Image
                  source={{
                    uri: `${S3_BASE_URL}${item.image}`,
                  }}
                  style={styles.articleImage}
                />

                <View style={styles.articleContent}>
                  <Text numberOfLines={2} style={styles.cardTitle}>
                    {item.headline}
                  </Text>

                  <Text numberOfLines={2} style={styles.cardDescription}>
                    {item.summary}
                  </Text>

                  <Text style={styles.cardDate}>
                    {item.published_date}
                  </Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Customer Testimonials Section */}
        {/* ******************************* */}
        <View style={styles.sectionContainer}>
          <Text
            style={[
              styles.sectionTitle,
              { paddingHorizontal: 16, marginBottom: 15 },
            ]}
          >
            From our happy customers
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16 }}
          >
            {testimonialsData.map((item, index) => {
              const testimonialTitle =
                item?.title ||
                (item?.rating ? `Rated ${item.rating}/5` : 'Happy customer');
              const testimonialFeedback = item?.feedback || item?.comment || '';
              const testimonialUserName =
                item?.userName || item?.user_name || 'Customer';

              return (
              <View key={item?.id || index} style={styles.testimonialCard}>
                <Image
                  source={require('../assets/quoteicon.png')}
                  style={styles.quoteIcon}
                />
                <Text style={styles.testimonialTitle}>{testimonialTitle}</Text>
                <Text style={styles.testimonialFeedback}>{testimonialFeedback}</Text>
                <View style={styles.userInfo}>
                  <View style={styles.userAvatarPlaceholder}>
                    {/* You can use a real Icon component here */}
                    {/* <View style={styles.avatarCircle} /> */}
                    <Image
                      source={require('../assets/profilepicuser.png')}
                      style={{ height: 20, width: 20, marginEnd: 6 }}
                    />
                  </View>
                  <Text style={styles.userName}>{testimonialUserName}</Text>
                </View>
              </View>
            )})}
          </ScrollView>
        </View>

        <View style={styles.footerContainer}>
          <Image
            source={require('../assets/homepagebutton.png')}
            style={styles.footerImage}
            resizeMode="cover"
          />
        </View>
      </ScrollView>
      {toast.visible && (
        <View
          style={{
            position: 'absolute',
            top: 10,
            left: 20,
            right: 20,
            backgroundColor:
              toast.type === 'success'
                ? '#4CAF50'
                : toast.type === 'error'
                  ? '#F44336'
                  : '#FFA000',
            padding: 12,
            borderRadius: 10,
            zIndex: 999,
            elevation: 5,
            flexDirection: 'row', // ✅ important for image + text
            alignItems: 'center',
          }}
        >
          {/* ✅ ADD IMAGE HERE */}
          <Image
            source={
              toast.type === 'success'
                ? require('../assets/done.png')
                : toast.type === 'error'
                  ? require('../assets/error.png')
                  : require('../assets/warning.png')
            }
            style={{
              width: 30,
              height: 30,
              marginRight: 10,
              resizeMode: 'contain',
            }}
          />

          {/* TEXT CONTENT */}
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#fff', fontWeight: 'bold' }}>
              {toast.title}
            </Text>
            <Text style={{ color: '#fff', marginTop: 2 }}>
              {toast.message}
            </Text>
          </View>
        </View>
      )}
      <HealthAIChatModal />
    </>
  );
};

export default Home;

const styles = StyleSheet.create({
  addBtn: {
    alignItems: 'center',
    borderColor: '#3D7FA6',
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 6,
  },
  inCartBtn: {
    backgroundColor: '#034664',
    borderColor: '#034664',
  },
  addText: { color: '#3D7FA6', fontSize: 13, fontWeight: '600' },
  inCartText: { color: '#fff' },
  articleCard: {
    backgroundColor: '#FFF',
    borderColor: '#EEE',
    borderRadius: 20,
    borderWidth: 1,
    elevation: 2,
    marginRight: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    width: 280,
  },
  articleContent: { padding: 12 },
  articleHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
    paddingHorizontal: 16,
  },
  articleImage: { height: 140, resizeMode: 'cover', width: '100%' },
  articleSection: { marginVertical: 20 },
  articleSubTitle: { color: '#444', fontSize: 13, marginTop: 2 },
  articleTitle: { color: '#000', fontSize: 18, fontWeight: 'bold' },
  badge: {
    alignItems: 'center',
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    height: 20,
    justifyContent: 'center',
    marginRight: -6,
    marginTop: -48,
    width: 20,
  },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
  badgeWrapper: { alignSelf: 'flex-start', marginBottom: -25, zIndex: 1 },
  bestPickCard: {
    backgroundColor: '#FFF',
    borderColor: '#E6E6E6',
    borderRadius: 16,
    borderWidth: 1,
    marginRight: 12,
    padding: 12,
    width: 150,
  },
  bestPickHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  bestPickImage: {
    height: 80,
    marginTop: 16,
    resizeMode: 'contain',
    width: '100%',
  },
  bestPickName: {
    color: '#000',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 8,
    minHeight: 16,
  },
  bestPickMrp: {
    color: '#888',
    fontSize: 11,
    marginTop: 4,
    minHeight: 14,
    textDecorationLine: 'line-through',
  },
  bestPickPrice: {
    color: '#000',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    minHeight: 18,
  },
  bestPickSection: { marginTop: 16 },
  bestPickTitle: { color: '#000', fontSize: 16, fontWeight: '600' },
  cardDate: { color: '#000', fontSize: 12, fontWeight: '600' },
  cardDescription: {
    color: '#666',
    fontSize: 12,
    lineHeight: 16,
    marginTop: 6,
  },
  cardTitle: {
    color: '#000',
    fontSize: 14,
    fontWeight: 'bold',
    lineHeight: 18,
  },
  categoryCard: {
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 14,
    elevation: 3,
    marginBottom: 12,
    paddingVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    width: '31%',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryImage: {
    height: 56,
    marginBottom: 6,
    resizeMode: 'contain',
    width: 56,
  },
  categoryText: {
    color: '#333',
    fontSize: 11,
    lineHeight: 15,
    marginHorizontal: 4,
    textAlign: 'center',
  },
  container: {
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    paddingBottom: 24,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  diabeticSection: { marginBottom: 20, marginTop: 16 },
  discountBackgroundImage: {
    alignItems: 'center',
    height: 45,
    justifyContent: 'center',
    marginTop: -12,
    width: 45,
  },
  discountTextBottom: { color: '#FFF', fontSize: 9, lineHeight: 10 },
  discountTextTop: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
    lineHeight: 11,
  },
  divider: { backgroundColor: '#F0F0F0', height: 1, marginVertical: 10 },
  hairHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  hairSection: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    marginBottom: 16,
    marginHorizontal: 16,
    marginTop: 16,
    padding: 14,
  },
  hairTitle: {
    color: '#000',
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 15,
    marginTop: 15,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 12,
  },
  headerIcons: { flexDirection: 'row' },
  icon: { height: 20, width: 20 },
  wishlisticon: { height: 18, width: 18 },
  iconBox: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  iconWrapper: { alignItems: 'flex-end', marginLeft: 10 },
  input: { color: '#000', flex: 1, fontSize: 14 },
  locationIcon: { height: 22, width: 22 },
  locationRow: { alignItems: 'center', flexDirection: 'row', marginTop: 10 },
  locationText: {
    color: '#1E1E1E',
    fontSize: 11,
    fontWeight: '500',
    marginLeft: 6,
    lineHeight: 15,
  },
  mrp: {
    color: '#888',
    fontSize: 11,
    marginTop: 4,
    textDecorationLine: 'line-through',
  },
  offerText: { color: '#18A558', fontWeight: '600' },
  price: { color: '#000', fontSize: 14, fontWeight: '600', marginBottom: 8 },
  productCard: {
    alignItems: 'center',
    backgroundColor: '#F2F0EF',
    borderRadius: 10,
    marginBottom: 16,
    padding: 15,
    width: '31%',
  },
  hairProductImageWrap: {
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
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  productImage: {
    height: 70,
    marginBottom: 6,
    resizeMode: 'contain',
    width: 70,
  },
  productName: { color: '#333', fontSize: 11, textAlign: 'center' },
  promoButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#F5FBE8',
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  promoButtonText: { color: '#6B4E47', fontSize: 14, fontWeight: '600' },
  promoCard: {
    alignSelf: 'center',
    borderRadius: 16,
    flexDirection: 'row',
    height: 150,
    marginRight: 20,
    marginVertical: 16,
    overflow: 'hidden',
    width: width - 32,
  },
  promoImage: { height: '85%', width: '90%' },
  promoLeft: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    flex: 1,
    justifyContent: 'center',
  },
  promoRight: {
    backgroundColor: '#B6A6A1',
    flex: 1,
    justifyContent: 'space-between',
    padding: 16,
  },
  promoText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  },
  quoteIcon: {
    height: 50,
    marginBottom: 10,
    resizeMode: 'contain',
    tintColor: '#276D94',
    width: 50,
  },
  saleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginTop: 16,
    width: width - 32,
  },
  saleImage: { height: 160, width: '100%', borderRadius: 12, resizeMode: 'stretch', },
  searchBox: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 35,
    flexDirection: 'row',
    marginTop: 18,
    paddingHorizontal: 10,
    paddingVertical: 20,
  },
  searchIcon: { height: 22, marginRight: 8, width: 18 },
  sectionContainer: { marginVertical: 20, backgroundColor: '#ffffff' },
  sectionTitle: { color: '#000', fontSize: 18, fontWeight: 'bold' },
  selfCareHeader: { flexDirection: 'row', marginBottom: 25 },
  selfCareOffer: { color: '#18A558', fontSize: 16, fontWeight: '600' },
  selfCareTitle: { color: '#000', fontSize: 16, fontWeight: '600' },
  selfCareWrapper: {
    backgroundColor: '#e2dede7c',
    borderRadius: 18,
    marginHorizontal: 16,
    marginTop: 12,
    padding: 14,
  },
  sliderThumb: {
    backgroundColor: '#000',
    borderRadius: 2,
    height: 4,
    width: 40,
  },
  sliderTrack: {
    alignSelf: 'center',
    backgroundColor: '#D9EEF2',
    borderRadius: 2,
    height: 4,
    marginBottom: 10,
    marginTop: 15,
    width: 80,
  },
  testimonialCard: {
    backgroundColor: '#FFF',
    borderColor: '#E0E0E0',
    borderRadius: 20,
    borderWidth: 1,
    elevation: 2,
    marginRight: 16,
    padding: 20,
    width: 280,
  },
  testimonialFeedback: {
    color: '#555',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 15,
  },
  testimonialTitle: {
    color: '#000',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  uploadBtn: {
    alignItems: 'center',
    borderColor: '#276D94',
    borderRadius: 12,
    borderWidth: 1.1,
    flexDirection: 'row',
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  uploadBtnIcon: {
    height: 18,
    marginRight: 8,
    tintColor: '#276D94',
    width: 18,
  },
  uploadBtnText: { color: '#276D94', fontSize: 14, fontWeight: '600' },
  uploadCard: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 14,
  },
  uploadIcon: { height: 22, marginRight: 12, width: 22 },
  uploadLeft: { alignItems: 'center', flex: 1, flexDirection: 'row' },
  uploadSub: { color: '#7A7A7A', fontSize: 12, marginTop: 9 },
  uploadTitle: { color: '#1E1E1E', fontSize: 14, fontWeight: '600' },
  userInfo: { alignItems: 'center', flexDirection: 'row' },
  userName: { color: '#333', fontSize: 14 },
  viewAll: {
    color: '#276D94',
    fontSize: 12,
    fontWeight: '600',
    marginStart: 5,
  },
  viewAllText: { color: '#276D94', fontSize: 14, fontWeight: '600' },
  footerContainer: {
    width: '100%',
    height: 100,
    backgroundColor: '#ffffff',
  },
  footerImage: { width: '100%', height: '100%' },
  homeTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E1E1E',
    marginBottom: 4,
  },
  prescriptionBox: {
    backgroundColor: '#fff',
    marginTop: 5,
    marginHorizontal: 2,
    borderRadius: 12,
    padding: 12,
    elevation: 2,
  },
  prescriptionTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  prescriptionInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 10,
    minHeight: 40,
    textAlignVertical: 'top',
    fontSize: 13,
    marginBottom: 10,
  },
  saveBtn: {
    backgroundColor: '#276D94',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#fff',
    fontWeight: '600',
  },
});
