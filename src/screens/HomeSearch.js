import React, { useState } from 'react';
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
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const DEFAULT_IMAGE = require('../assets/noimage.png');

const HomeSearch = () => {
  const navigation = useNavigation();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(1);
  const [wishlist, setWishlist] = useState({});

  const pharmacies = [
    {
      id: 101,
      name: 'Apollo Pharmacy',
      rating: 4.4,
      reviews: '(79k)',
      category: 'Pets Pharmaceuticals',
      distance: '10-15 mins',
      location: '1.5km',
      image: DEFAULT_IMAGE,
      isOpen: true,
    },
    {
      id: 102,
      name: 'MedPlus Pharmacy',
      rating: 4.6,
      reviews: '(45k)',
      category: 'Pets Pharmaceuticals',
      distance: '8-12 mins',
      location: '1.2km',
      image: DEFAULT_IMAGE,
      isOpen: true,
    },
  ];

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

  const toggleWishlist = (item) => {
    setWishlist(prev => {
      const updated = { ...prev };
      if (updated[item.id]) {
        delete updated[item.id];
      } else {
        updated[item.id] = true;
      }
      return updated;
    });
  };

  const PharmacyCard = ({ item }) => (
    <TouchableOpacity style={styles.pharmacyCard}>
      <Image source={item.image} style={styles.pharmacyImage} />

      <View style={styles.pharmacyInfo}>
        <Text style={styles.pharmacyName}>{item.name}</Text>

        <View style={styles.ratingRow}>
          <Text style={styles.ratingText}>⭐ {item.rating} {item.reviews}</Text>
        </View>

        <Text style={styles.categoryText}>{item.category}</Text>

        <View style={styles.locationRow}>
          <Text style={styles.deliveryTime}>{item.distance} • {item.location}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const ProductCard = ({ item }) => {
    const isWishlisted = !!wishlist[item.id];


    return (
      <View style={styles.medicincard}>

        {/* ❤️ Wishlist Icon */}
        <TouchableOpacity
          style={styles.wishlistIconContainer}
          onPress={() => toggleWishlist(item)}
        >
          <Image
            source={
              isWishlisted
                ? require('../assets/Wishlist_field.png')
                : require('../assets/wishlist.png')
            }
            style={styles.wishlistIcon}
          />
        </TouchableOpacity>

        <View style={styles.imageSection}>
          <Image source={item.image} style={styles.productImage} />
        </View>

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

        <TouchableOpacity style={styles.cartButton}>
          <Text style={styles.cartButtonText}>Add To Cart</Text>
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
                onChangeText={setSearchQuery}
              />
            </View>

            <TouchableOpacity
              style={styles.addButton}
              onPress={() => navigation.navigate('ProductDetails')}
            >
              <Image source={require('../assets/plus.png')} style={styles.plusIcon} />
            </TouchableOpacity>
          </View>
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
          data={activeCategory === 1 ? pharmacies : products}
          renderItem={({ item }) => activeCategory === 1 ? <PharmacyCard item={item} /> : <ProductCard item={item} />}
          keyExtractor={(item) => item.id.toString()}
          numColumns={activeCategory === 1 ? 1 : 2}
          contentContainerStyle={styles.listPadding}
          columnWrapperStyle={activeCategory === 2 ? styles.columnWrapper : null}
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
    borderRadius: 15,
    marginBottom: 15,
    padding: 10,
    elevation: 2,
  },
  imageSection: { paddingTop: 6 },
  productImage: { width: '60%', height: 60, resizeMode: 'contain' },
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
  cartButtonText: { color: '#fff', fontSize: 12, fontWeight: '600' },

  // WISHLIST ICON (without absolute)
  wishlistIconContainer: {
    alignSelf: 'flex-end',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 6,
    marginBottom: 6,
    elevation: 5,
  },
  wishlistIcon: { width: 18, height: 18, tintColor: '#ff3b5c' },

  // SUGGESTION DROPDOWN
  suggestionDropdown: {
    height: 400,
    backgroundColor: '#fff',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#A8C9DA',
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    marginTop: 10,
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

});
