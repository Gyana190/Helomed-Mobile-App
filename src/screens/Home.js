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
} from 'react-native';
import React, { useRef, useState, useEffect } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { ScrollView } from 'react-native-gesture-handler';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BASE_URL from '../constant/Url';
import { useFocusEffect } from '@react-navigation/native';
import { io } from "socket.io-client";
import { launchImageLibrary } from 'react-native-image-picker';
import { requestGalleryPermission } from '../components/Permission';

const { width } = Dimensions.get('window');

const DIABETIC_ESSENTIALS = [
  {
    id: 1,
    name: 'Sugar-Free',
    image: require('../assets/sugarfree.png'),
    mrp: 300.25,
    price: 289.11,
    discount: '15% off',
  },
  {
    id: 2,
    name: 'Organic Stevia',
    image: require('../assets/stevia.png'),
    mrp: 460.5,
    price: 400.0,
    discount: '20% off',
  },
  {
    id: 3,
    name: 'Glucometer',
    image: require('../assets/glucometer.png'),
    mrp: 1860.11,
    price: 1000.0,
    discount: '20% off',
  },
  {
    id: 4,
    name: 'Protein',
    image: require('../assets/protein.png'),
    mrp: 1200.0,
    price: 999.0,
    discount: '30% off',
  },
];

const bestPicks = [
  {
    id: '1',
    name: 'Hajmola (Imli)',
    image: require('../assets/hajmola.png'),
    discount: '20% Off',
    mrp: '100.25',
    price: '59.00',
  },
  {
    id: '2',
    name: 'Hajmola (combo)',
    image: require('../assets/hajmolacombo.png'),
    discount: '30% Off',
    mrp: '600.5',
    price: '350.05',
  },
  {
    id: '3',
    name: 'Glucon-D (500 gm) + nycil (200 gm)',
    image: require('../assets/glucond.png'),
    discount: '35% Off',
    mrp: '500.15',
    price: '400.00',
  },
  {
    id: '4',
    name: 'Sugar-Free',
    image: require('../assets/sugarfree.png'),
    discount: '50% Off',
    mrp: '1200.00',
    price: '999.00',
  },
];

const hairCareProducts = [
  {
    id: '1',
    name: 'Mediker lice treatment s...',
    image: require('../assets/product1.png'),
  },
  {
    id: '2',
    name: 'Himalaya anti-hair fall...',
    image: require('../assets/product6.png'),
  },
  {
    id: '3',
    name: 'Zandu onion oil',
    image: require('../assets/product2.png'),
  },
  {
    id: '4',
    name: 'Cetaphil baby sham...',
    image: require('../assets/product3.png'),
  },
  {
    id: '5',
    name: 'Kesh king anti-hairfal...',
    image: require('../assets/product4.png'),
  },
  {
    id: '6',
    name: 'Sesa hair oil',
    image: require('../assets/product5.png'),
  },
];

const banners = [
  require('../assets/banner.png'),
  require('../assets/banner.png'),
  require('../assets/banner.png'),
];
const middlebanner = [
  require('../assets/banner2.png'),
  require('../assets/banner2.png'),
  require('../assets/banner2.png'),
];
const HEALTH_ARTICLES = [
  {
    id: '1',
    title: 'Wellness Begins with One Fresh Morning 🌿',
    description:
      '“Fuel your body, refresh your mind, and start your day with movement.”',
    date: '25 Dec 2025',
    image: require('../assets/article.png'), // Use your uploaded image here
  },
  {
    id: '2',
    title: 'Wellness Begins with One Fresh Morning 🌿',
    description:
      '“Fuel your body, refresh your mind, and start your day with movement.”',
    date: '25 Dec 2024',
    image: require('../assets/article.png'),
  },
];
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
  const [wishlistCount, setWishlistCount] = useState(0);
  const [isUploaded, setIsUploaded] = useState(false);
  const [prescriptionUrl, setPrescriptionUrl] = useState(null);
  const [defaultAddress, setDefaultAddress] = useState(null);
  const [homeData, setHomeData] = useState(null);
  const [loading, setLoading] = useState(false);
  const bannerRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);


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

      // ✅ Find default address
      const defaultAddr = addressList.find(item => item.is_default);

      if (defaultAddr) {
        setDefaultAddress(defaultAddr);
      }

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
          uri: `https://helomed.s3.ap-south-2.amazonaws.com/${item.icon_url}`,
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
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      fetchCartCount();
      fetchWishlistCount();
      fetchDefaultAddress();
    }, [])
  );
  // *******************************************************************

  const handleUploadPrescription = async () => {
    const hasPermission = await requestGalleryPermission();

    if (!hasPermission) {
      alert("Permission denied");
      return;
    }

    try {
      const token = await AsyncStorage.getItem('token');

      launchImageLibrary(
        {
          mediaType: 'photo',
          quality: 0.7,
        },
        async (response) => {
          if (response.didCancel) return;
          if (response.errorCode) return;

          const image = response.assets[0];

          const formData = new FormData();

          formData.append('prescription', {
            uri: image.uri,
            type: image.type,
            name: image.fileName || 'prescription.jpg',
          });

          const res = await axios.post(
            `https://helo.thynxai.cloud/user/upload-prescription`,
            formData,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'multipart/form-data',
              },
            }
          );

          if (res.data?.success) {
            setIsUploaded(true); // ✅ only mark uploaded
          }
        }
      );
    } catch (error) {
      console.log(error);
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

  // ******************************************************************

  const addToCart = async (retailerProductId) => {
    try {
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

    } catch (error) {
      console.log(
        "❌ Add to cart error:",
        error.response?.data || error.message
      );
    }
  };

  //   useEffect(() => {
  //   let socket;

  //   const connectSocket = async () => {
  //     try {
  //       const rawToken = await AsyncStorage.getItem("token");
  //       if (!rawToken) return;

  //       const cleanToken = rawToken.replace(/"/g, "").trim();

  //       socket = io("https://helo.thynxai.cloud", {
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

  return (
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
                Home{'\n '}
                {defaultAddress
                  ? `${defaultAddress.landmark}, ${defaultAddress.pincode}`
                  : 'Fetching location...'}
              </Text>
            </View>
          </View>

          <View style={styles.headerIcons}>
            <View style={styles.iconWrapper}>
              <View style={styles.iconBox}>
                <TouchableOpacity
                  onPress={() => navigation.navigate('Notification')}
                >
                  <Image
                    source={require('../assets/bell.png')}
                    style={styles.icon}
                  />
                </TouchableOpacity>
              </View>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>3</Text>
              </View>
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
                  uri: `https://helomed.s3.ap-south-2.amazonaws.com/${item.banner_image}`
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
        {homeData?.categories?.skincare?.map((item, index) => (
          <View key={index} style={styles.promoCard}>
            {/* LEFT SIDE */}
            <View style={styles.promoLeft}>
              <Image
                source={{
                  uri: item.image
                    ? `https://helomed.s3.ap-south-2.amazonaws.com/${item.image}`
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
                  navigation.navigate('ProductDetails', {
                     productId: item.id, 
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
                    inputRange: [0, (width - 32) * (middlebanner.length - 1)],
                    outputRange: [0, 40],
                    extrapolate: 'clamp',
                  }),
                },
              ],
            },
          ]}
        />
      </View>

      {/* Diabatic Section */}
      {/* ********************** */}
      <View style={styles.diabeticSection}>
        {/* Header */}
        <View style={styles.bestPickHeader}>
          <Text style={styles.bestPickTitle}>Diabetic essential</Text>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('diabetic_essential', {
                title: 'Diabetic Essential',
                data: DIABETIC_ESSENTIALS, // ✅ PASS DATA FROM HOME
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
          {DIABETIC_ESSENTIALS.map(item => (
            <View key={item.id} style={styles.bestPickCard}>
              {/* The Badge Container - No absolute position used */}
              <View style={styles.badgeWrapper}>
                <ImageBackground
                  source={require('../assets/quantity.png')} // Replace with your actual filename
                  style={styles.discountBackgroundImage}
                  resizeMode="contain"
                >
                  <Text style={styles.discountTextTop}>
                    {item.discount.split('%')[0]}%
                  </Text>
                  <Text style={styles.discountTextBottom}>Off</Text>
                </ImageBackground>
              </View>
              <Image source={item.image} style={styles.bestPickImage} />

              <Text numberOfLines={2} style={styles.bestPickName}>
                {item.name}
              </Text>

              <Text style={styles.mrp}>₹ {item.mrp}</Text>
              <Text style={styles.price}>₹ {item.price}</Text>

              <TouchableOpacity style={styles.addBtn}
                onPress={() => addToCart(item.id)}>
                <Text style={styles.addText}>ADD</Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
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
            <TouchableOpacity>
              <Text style={styles.viewAll}>View all</Text>
            </TouchableOpacity>
          </View>

          {/* Grid */}
          <View style={styles.productGrid}>
            {homeData?.categories?.haircare?.map(item => (
              <TouchableOpacity key={item.id} style={styles.productCard}>
                <Image
                  source={{
                    uri: item.image
                      ? `https://helomed.s3.ap-south-2.amazonaws.com/${item.image}`
                      : 'https://via.placeholder.com/100',
                  }}
                  style={styles.productImage}
                />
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
                      ? `https://helomed.s3.ap-south-2.amazonaws.com/${item.image}`
                      : 'https://via.placeholder.com/100',
                  }}
                  style={styles.bestPickImage}
                />

                <Text numberOfLines={2} style={styles.bestPickName}>
                  {item.name}
                </Text>

                {item.mrp && <Text style={styles.mrp}>₹ {item.mrp}</Text>}
                <Text style={styles.price}>₹ {item.price}</Text>

                <TouchableOpacity
                  style={styles.addBtn}
                  onPress={() => addToCart(item.product_id)}
                >
                  <Text style={styles.addText}>ADD</Text>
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
                  uri: `https://helomed.s3.ap-south-2.amazonaws.com/${item.image}`,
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
          {TESTIMONIALS.map(item => (
            <View key={item.id} style={styles.testimonialCard}>
              <Image
                source={require('../assets/quoteicon.png')}
                style={styles.quoteIcon}
              />
              <Text style={styles.testimonialTitle}>{item.title}</Text>
              <Text style={styles.testimonialFeedback}>{item.feedback}</Text>
              <View style={styles.userInfo}>
                <View style={styles.userAvatarPlaceholder}>
                  {/* You can use a real Icon component here */}
                  {/* <View style={styles.avatarCircle} /> */}
                  <Image
                    source={require('../assets/profilepicuser.png')}
                    style={{ height: 20, width: 20, marginEnd: 6 }}
                  />
                </View>
                <Text style={styles.userName}>{item.userName}</Text>
              </View>
            </View>
          ))}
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
  addText: { color: '#3D7FA6', fontSize: 13, fontWeight: '600' },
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
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 50,
    lineHeight: 14,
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
    marginTop: 20,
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
  locationText: {
    color: '#1E1E1E',
    fontSize: 11,   // 👈 smaller font
    fontWeight: '500',
    marginLeft: 6,
  },
});
