import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  ImageBackground,
} from 'react-native';
import React, { useState, useEffect }  from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import BASE_URL from '../constant/Url';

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

const CATEGORYDATA = [
  {
    id: '1',
    title: 'Medicine & Supplements',
    image: require('../assets/medicines.png'),
  },
  {
    id: '2',
    title: 'Food & Nutrition',
    image: require('../assets/supliments.png'),
  },
  {
    id: '3',
    title: 'Baby & Personal\nHygiene Essentials',
    image: require('../assets/Group 49.png'),
  },
  {
    id: '4',
    title: 'Medical Devices',
    image: require('../assets/Group 55.png'),
  },
  {
    id: '5',
    title: 'Personal Care',
    image: require('../assets/Group 57.png'),
  },
  {
    id: '6',
    title: 'Explore More',
    image: require('../assets/Group 59.png'),
  },
];




const Category = ({ navigation }) => {
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);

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


useEffect(() => {
  fetchCategories();
}, []);

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.screenHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image
            source={require('../assets/back.png')}
            style={styles.backButton}
          />
        </TouchableOpacity>
        <Text style={styles.screenTitle}>Category</Text>
        <View style={{ width: 20 }} />
      </View>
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

      <View
        style={{ backgroundColor: '#ffc0cb', borderRadius: 25, marginTop: 20 }}
      >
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
            {hairCareProducts.map(item => (
              <TouchableOpacity key={item.id} style={styles.productCard}>
                <Image source={item.image} style={styles.productImage} />
                <Text numberOfLines={2} style={styles.productName}>
                  {item.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* Diabatic Section */}
      {/* ********************** */}
      <View style={styles.diabeticSection}>
        {/* Header */}
        <View style={styles.bestPickHeader}>
          <Text style={styles.bestPickTitle}>Diabetic essential</Text>
          <TouchableOpacity>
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

              <TouchableOpacity style={styles.addBtn}>
                <Text style={styles.addText}>ADD</Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      </View>
    </ScrollView>
  );
};

export default Category;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  // Screen Header & Navigation
  screenHeader: {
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
  selfCareWrapper: {
    backgroundColor: '#e2dede7c',
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 18,
    padding: 14,
  },

  selfCareHeader: { flexDirection: 'row', marginBottom: 25 },

  selfCareTitle: { fontSize: 16, fontWeight: '600', color: '#000' },

  selfCareOffer: { fontSize: 16, fontWeight: '600', color: '#18A558' },

  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  categoryCard: {
    width: '31%',
    backgroundColor: '#FFF',
    borderRadius: 14,
    alignItems: 'center',
    paddingVertical: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },

  categoryImage: {
    width: 56,
    height: 56,
    resizeMode: 'contain',
    marginBottom: 6,
  },

  categoryText: {
    fontSize: 11,
    color: '#333',
    textAlign: 'center',
    lineHeight: 15,
    marginHorizontal: 4,
  },
  hairSection: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
  },

  hairHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },

  hairTitle: {
    marginTop: 15,
    fontSize: 11,
    fontWeight: '600',
    color: '#000',
    marginBottom: 15,
  },

  offerText: {
    color: '#18A558',
    fontWeight: '600',
  },

  viewAll: {
    fontSize: 12,
    color: '#276D94',
    fontWeight: '600',
    marginStart: 5,
  },

  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  productCard: {
    width: '31%',
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: '#F2F0EF',
    padding: 15,
    borderRadius: 10,
  },

  productImage: {
    width: 70,
    height: 70,
    resizeMode: 'contain',
    marginBottom: 6,
  },

  productName: {
    fontSize: 11,
    textAlign: 'center',
    color: '#333',
  },
  bestPickSection: {
    marginTop: 16,
  },
  diabeticSection: {
    marginTop: 16,
    marginBottom: 20,
  },
  bestPickHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },

  bestPickTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },

  discountBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: '#3D7FA6',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    zIndex: 1,
  },

  discountText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '600',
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

  addText: {
    color: '#3D7FA6',
    fontWeight: '600',
    fontSize: 13,
  },
  bestPickCard: {
    width: 150,
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 12,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E6E6E6',
    // alignSelf: 'flex-start' helps keep items from stretching
  },

  badgeWrapper: {
    alignSelf: 'flex-start', // Keeps badge at the top left
    marginTop: -5,
    marginLeft: -5,
    marginBottom: -15, // Pulls the product image up closer
    zIndex: 1,
  },

  discountBackgroundImage: {
    width: 42,
    height: 42,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -12,
  },

  discountTextTop: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 11,
  },

  discountTextBottom: {
    color: '#FFF',
    fontSize: 9,
    textAlign: 'center',
    lineHeight: 10,
  },

  bestPickImage: {
    width: '100%',
    height: 80,
    resizeMode: 'contain',
    alignSelf: 'center',
    marginTop: 10,
  },

  bestPickName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#000',
    marginTop: 8,
    height: 32, // Fixed height keeps prices aligned if name is short
  },
});
