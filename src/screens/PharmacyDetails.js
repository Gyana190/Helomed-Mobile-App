import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TextInput,
    TouchableOpacity,
    FlatList,
    ActivityIndicator,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useRoute } from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BASE_URL, { S3_BASE_URL } from '../constant/Url';
const IMAGE_BASE_URL = S3_BASE_URL;
const DEFAULT_PHARMACY_IMAGE = require('../assets/pharmacy1.png');


const PharmacyDetails = () => {
    const navigation = useNavigation();
    const [isFocused, setIsFocused] = React.useState(false);
    const [searchText, setSearchText] = React.useState('');


    const route = useRoute();

    const { pharmacy, retailerId } = route.params;

    const [products, setProducts] = React.useState([]);
    const [loading, setLoading] = React.useState(false);
    const [wishlistItems, setWishlistItems] = React.useState({});
    const [wishlistLoadingId, setWishlistLoadingId] = React.useState(null);
    const [cartItems, setCartItems] = React.useState({});
    const [cartLoadingId, setCartLoadingId] = React.useState(null);

    const getImageUrl = (input) => {
        if (!input) return null;

        const normalize = (value) => {
            if (!value) return null;
            if (typeof value === 'string') return value;
            if (Array.isArray(value)) {
                for (const entry of value) {
                    const normalized = normalize(entry);
                    if (normalized) return normalized;
                }
                return null;
            }
            if (typeof value === 'object') {
                if (typeof value.uri === 'string') return value.uri;
                if (typeof value.url === 'string') return value.url;
                if (typeof value.path === 'string') return value.path;
                if (typeof value.image === 'string') return value.image;
            }
            return null;
        };

        const rawPath = normalize(input);
        if (!rawPath) return null;

        const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(rawPath);
        return hasScheme ? rawPath : `${IMAGE_BASE_URL}${rawPath}`;
    };

    const filteredProducts = products.filter(item =>
        item.name?.toLowerCase().includes(searchText.toLowerCase()) ||
        item.companyName?.toLowerCase().includes(searchText.toLowerCase()) ||
        item.composition?.toLowerCase().includes(searchText.toLowerCase())
    );

    const pharmacyImageSource = React.useMemo(() => {
        const rawImage =
            pharmacy?.image ||
            pharmacy?.shop_photo ||
            pharmacy?.photo ||
            pharmacy?.image_url ||
            pharmacy?.imageUrl;

        const resolved = getImageUrl(rawImage);
        return resolved ? { uri: resolved } : DEFAULT_PHARMACY_IMAGE;
    }, [pharmacy]);
    const fetchRetailerProducts = async () => {
        setLoading(true);
        try {
            const token = await AsyncStorage.getItem('token');

            console.log("Retailer ID:", retailerId);
            console.log("Token:", token);

            const url = `${BASE_URL}user-search/retailer/${retailerId}/products`;
            console.log("API URL:", url);

            const res = await axios.get(url, {
                headers: { Authorization: `Bearer ${token}` },
            });

            console.log("API RESPONSE:", res.data);

            const list = res.data?.data?.products || [];

            console.log("Product List:", list);

            const formatted = list.map(item => ({
                id: item.id,
                retailer_product_id: item.retailer_product_id || item.id,
                name: item.product_name,
                price: item.price,
                stock: item.stock,
                composition: item.salt_composition || "N/A",
                companyName: item.brand_name || "N/A",
                mrp: item.price,
                image: getImageUrl(item.product_image)
                    ? { uri: getImageUrl(item.product_image) }
                    : require('../assets/noimage.png'),
                storeName: pharmacy.name,
            }));

            setProducts(formatted);

        } catch (error) {
            console.log("ERROR:", error.response || error);
        } finally {
            setLoading(false);
        }
    };
    React.useEffect(() => {
        fetchRetailerProducts();
    }, []);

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
        const productId = item.retailer_product_id || item.id;

        try {
            setCartLoadingId(String(productId));

            const token = await AsyncStorage.getItem('token');
            if (!token) return;

            await axios.post(
                `${BASE_URL}user-cart/cart`,
                {
                    retailer_product_id: productId,
                    quantity: 1,
                },
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            fetchCartItems();
        } catch (error) {
            console.log('Add Cart Error:', error.response?.data || error.message);
        } finally {
            setCartLoadingId(null);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchWishlistItems();
            fetchCartItems();
        }, [])
    );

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


    const ProductCard = ({ item }) => {
        const productId = String(item.retailer_product_id || item.id);
        const isWishlisted = !!wishlistItems[productId];
        const isAdded = !!cartItems[productId];

        return (
            <View style={styles.medicincard}>

                <View style={styles.topRow}>
                    <TouchableOpacity
                        onPress={() => handleWishlist(item)}
                        style={styles.wishlistIconContainer}
                        disabled={wishlistLoadingId === productId}
                    >
                        {wishlistLoadingId === productId ? (
                            <ActivityIndicator size="small" color="#276D94" />
                        ) : (
                            <Image
                                source={
                                    isWishlisted
                                        ? require('../assets/Wishlist_field.png')
                                        : require('../assets/wishlist.png')
                                }
                                style={styles.wishlistIcon}
                            />
                        )}
                    </TouchableOpacity>
                </View>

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

                <Text style={styles.mrpText} numberOfLines={1}>{item.composition}</Text>
                <Text style={styles.mrpText} numberOfLines={1}>{item.companyName}</Text>

                <View style={styles.priceRow}>
                    <Text style={styles.mrpStrike}>₹{item.mrp}</Text>
                    <Text style={styles.priceMain}>₹{item.price}</Text>
                </View>

                <TouchableOpacity
                    style={[styles.cartButton, isAdded && styles.inCartButton]}
                    onPress={() =>
                        isAdded
                            ? navigation.navigate('cart')
                            : handleAddToCart(item)
                    }
                    disabled={cartLoadingId === productId}
                >
                    {cartLoadingId === productId ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : (
                        <Text style={styles.cartButtonText}>
                            {isAdded ? 'In Cart' : 'Add To Cart'}
                        </Text>
                    )}
                </TouchableOpacity>

            </View>
        );
    };

    return (
        <View style={styles.container}>

            {/* HEADER (TOP FIXED) */}
            <View style={styles.headerRow}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Image
                        source={require('../assets/back.png')}
                        style={styles.headerIcon}
                    />
                </TouchableOpacity>

                <View style={styles.rightIcons}>

                    <TouchableOpacity style={{ marginLeft: 12 }}>
                        <Image
                            source={require('../assets/share.png')}
                            style={styles.headerIcon}
                        />
                    </TouchableOpacity>
                </View>
            </View>

            {/* CARD */}
            <View style={styles.card}>
                <Image
                    source={pharmacyImageSource}
                    style={styles.image}
                />

                <View style={styles.detailsContainer}>
                    <View style={styles.detailsContainer}>

                        {/* Top Row (Name + Rating) */}
                        <View style={styles.topRowBetween}>
                            <Text style={styles.title}>{pharmacy.name}</Text>
                            <Text style={styles.rating}>
                                ⭐ {pharmacy.rating} {pharmacy.reviews}
                            </Text>
                        </View>

                        {/* Address (2 lines) */}
                        <Text style={styles.location} numberOfLines={2}>
                            📍 {pharmacy.address}
                        </Text>
                    </View>
                </View>
            </View>

            {/* SEARCH */}
            <View
                style={[
                    styles.searchContainer,
                    { borderColor: isFocused ? '#007BFF' : '#c0deff' }
                ]}
            >
                <TextInput
                    placeholder="Search in shop"
                    style={styles.searchInput}
                    placeholderTextColor="#000"
                    value={searchText}
                    onChangeText={setSearchText}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                />
            </View>
            <FlatList
                data={filteredProducts}
                renderItem={({ item }) => <ProductCard item={item} />}
                keyExtractor={(item) => item.id.toString()}
                numColumns={2}
                contentContainerStyle={{ paddingTop: 15 }}
                columnWrapperStyle={{ justifyContent: 'space-between' }}
                ListEmptyComponent={() => (
                    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 }}>
                        {loading ? (
                            <ActivityIndicator size="large" color="#276D94" />
                        ) : (
                            <Text style={{ fontSize: 16, color: '#555' }}>No products found.</Text>
                        )}
                    </View>
                )}
            />

        </View>
    )
};

export default PharmacyDetails;


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
        padding: 10,

    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 10,
        marginBottom: 10,
        marginTop: 5,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    rightIcons: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerIcon: {
        width: 22,
        height: 22,
        tintColor: '#000',
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 15,
        overflow: 'hidden',
        elevation: 3,
    },

    image: {
        width: '100%',
        height: 160,
    },

    detailsContainer: {
        padding: 5,
    },

    rowBetween: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },

    title: {
        fontSize: 16,
        fontWeight: '600',
    },

    rating: {
        fontSize: 13,
        color: '#555',
    },

    location: {
        fontSize: 12,
        color: '#666',
        marginTop: 4,
        lineHeight: 15,
    },

    time: {
        fontSize: 12,
        color: '#999',
    },

    searchContainer: {
        marginTop: 15,
        backgroundColor: '#fff',
        borderRadius: 10,
        paddingHorizontal: 10,
        elevation: 2,
        borderWidth: 1.5,

    },

    searchInput: {
        height: 45,
        fontSize: 14,
        color: '#333',
    },
    medicincard: {
        backgroundColor: '#F2F2F2',
        width: '48%',
        borderRadius: 20,
        marginBottom: 15,
        padding: 10,
        elevation: 2,
        minHeight: 285,
        justifyContent: 'space-between',
    },

    imageSection: {
        paddingTop: 6,
        alignItems: 'center',
        marginTop: -25,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    wishlistIconContainer: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 2,
        zIndex: 1,
    },
    wishlistIcon: {
        width: 20,
        height: 20,
        resizeMode: 'contain',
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

    productImage: {
        width: '60%',
        height: '80%',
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
        minHeight: 15,
    },

    mrpText: {
        fontSize: 11,
        color: '#999',
        marginTop: 4,
        minHeight: 15,
    },

    priceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 6,
        minHeight: 18,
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
        marginTop: 'auto',
        backgroundColor: '#276D94',
        paddingVertical: 8,
        borderRadius: 8,
        alignItems: 'center',
    },
    inCartButton: {
        backgroundColor: '#034664',
    },

    cartButtonText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    topRowBetween: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
});