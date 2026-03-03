import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView,FlatList, } from 'react-native'
import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';


const DEFAULT_IMAGE = require('../assets/noimage.png');

const dummyProducts = [
  {
    id: '1',
    name: 'Paracetamol 500mg Tablet',
    composition: 'Paracetamol',
    companyName: 'Cipla',
    mrp: 50,
    price: 35,
    storeName: 'Apollo Pharmacy',
    image: DEFAULT_IMAGE,
  },
  {
    id: '2',
    name: 'Vitamin C Supplement',
    composition: 'Ascorbic Acid',
    companyName: 'Sun Pharma',
    mrp: 120,
    price: 95,
    storeName: 'MedPlus',
    image: DEFAULT_IMAGE,
  },
  {
    id: '3',
    name: 'Calcium Tablets',
    composition: 'Calcium Carbonate',
    companyName: 'Dr Reddy',
    mrp: 200,
    price: 150,
    storeName: 'Wellness Store',
    image: DEFAULT_IMAGE,
  },
  {
    id: '4',
    name: 'Cough Syrup',
    composition: 'Dextromethorphan',
    companyName: 'Abbott',
    mrp: 90,
    price: 70,
    storeName: 'City Medical',
    image: DEFAULT_IMAGE,
  },
];

const Wishlist = ({ navigation }) => {
    const [wishlistItems, setWishlistItems] = useState({});

    const ProductCard = ({ item }) => {
        return (
            <View style={styles.medicincard}>

                {/* Wishlist Toggle */}
                <View style={styles.topRow}>
                    <View style={{ flex: 1 }} />
                    <TouchableOpacity
                        onPress={() =>
                            setWishlistItems(prev => ({
                                ...prev,
                                [item.id]: !prev[item.id],
                            }))
                        }
                        style={styles.wishlistIconContainer}
                    >
                        <Image
                            source={
                                wishlistItems[item.id]
                                    ? require('../assets/Wishlist_field.png')
                                    : require('../assets/wishlist.png')
                            }
                            style={styles.wishlistIcon}
                        />
                    </TouchableOpacity>
                </View>

                {/* Product Image */}
                <View style={styles.imageSection}>
                    <Image source={item.image} style={styles.productImage} />
                </View>

                <Text style={styles.productName} numberOfLines={2}>
                    {item.name}
                </Text>

                <Text style={styles.storeText}>{item.storeName}</Text>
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
        <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
            <View style={{ flex: 1}}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Image
                            source={require('../assets/back.png')}
                            style={styles.backIcon}
                        />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>My Wishlist</Text>
                </View>
                <FlatList
                    data={dummyProducts}
                    renderItem={({ item }) => <ProductCard item={item} />}
                    keyExtractor={(item) => item.id}
                    numColumns={2}
                    columnWrapperStyle={{ justifyContent: 'space-between', paddingHorizontal: 16 }}
                    contentContainerStyle={{ paddingTop: 20 }}
                    showsVerticalScrollIndicator={false}
                />
            </View>
        </SafeAreaView>
    )
}

export default Wishlist;


const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 56,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    backIcon: { width: 20, height: 20 },
    headerTitle: { fontSize: 16, fontWeight: 'bold', marginLeft: 16 },
     medicincard: {
    backgroundColor: '#F2F2F2',
    width: '48%',
    borderRadius: 15,
    marginBottom: 15,
    padding: 10,
    elevation: 2,
  },

  topRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },

  wishlistIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },

  wishlistIcon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
  },

  imageSection: {
    paddingTop: 6,
    alignItems: 'center',
  },

  productImage: {
    width: '60%',
    height: 60,
    resizeMode: 'contain',
  },

  productName: {
    fontSize: 13,
    fontWeight: '500',
    minHeight: 36,
    marginTop: 6,
  },

  storeText: {
    fontSize: 11,
    color: '#276D94',
    marginTop: 4,
    fontWeight: '500',
  },

  mrpText: {
    fontSize: 11,
    color: '#999',
    marginTop: 4,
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

  cartButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
})