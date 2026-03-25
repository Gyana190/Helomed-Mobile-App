import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TextInput,
    TouchableOpacity,
    FlatList,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useRoute } from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BASE_URL from '../constant/Url';
const IMAGE_BASE_URL = "https://helomed.s3.ap-south-2.amazonaws.com/";


const PharmacyDetails = () => {
    const navigation = useNavigation();
    const [isFocused, setIsFocused] = React.useState(false);


    const route = useRoute();

    const { pharmacy, retailerId } = route.params;

    const [products, setProducts] = React.useState([]);
    const [loading, setLoading] = React.useState(false);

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
                name: item.product_name,
                price: item.price,
                stock: item.stock,
                composition: item.salt_composition || "N/A",
                companyName: item.brand_name || "N/A",
                mrp: item.price,
                image: item.product_image
                    ? {
                        uri: item.product_image.startsWith("http")
                            ? item.product_image
                            : IMAGE_BASE_URL + item.product_image,
                    }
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


    const ProductCard = ({ item }) => {
        return (
            <View style={styles.medicincard}>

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
                    source={require('../assets/pharmacy1.png')}
                    style={styles.image}
                />

                <View style={styles.detailsContainer}>
                    <View style={styles.rowBetween}>
                        <Text style={styles.title}>{pharmacy.name}</Text>
                        <Text style={styles.rating}>
                            ⭐ {pharmacy.rating} {pharmacy.reviews}
                        </Text>

                        <Text style={styles.location}>
                            📍 {pharmacy.location}
                        </Text>

                        <Text style={styles.time}>
                            {pharmacy.distance}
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
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                />
            </View>
            <FlatList
                data={products}
                renderItem={({ item }) => <ProductCard item={item} />}
                keyExtractor={(item) => item.id.toString()}
                numColumns={2}
                contentContainerStyle={{ paddingTop: 15 }}
                columnWrapperStyle={{ justifyContent: 'space-between' }}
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
        padding: 12,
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
        fontSize: 13,
        color: '#666',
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
        borderRadius: 15,
        marginBottom: 15,
        padding: 10,
        elevation: 2,
    },

    imageSection: {
        paddingTop: 6,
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
});