import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const CartBar = ({ cartItems = {}, products = [], searchResults = [] }) => {
    const navigation = useNavigation();
    const insets = useSafeAreaInsets();

    const cartKeys = Object.keys(cartItems);

    if (cartKeys.length === 0) return null;

    // Calculate full cart total even when some products are not in current category/search lists.
    const totalAmount = cartKeys.reduce((sum, key) => {
        const quantity = Number(cartItems[key]?.quantity || 0);
        const product =
            products.find(p => String(p.id) === key) ||
            searchResults.find(p => String(p.id) === key);

        const unitPrice = Number(
            product?.price ?? cartItems[key]?.unit_price ?? 0
        );

        return sum + unitPrice * quantity;
    }, 0);

    const totalQuantity = cartKeys.reduce(
        (sum, key) => sum + Number(cartItems[key]?.quantity || 0),
        0
    );

    return (
        <View style={[
            styles.container,
            { bottom: insets.bottom + 10 } // 👈 FIX HERE
        ]}>

            {/* LEFT SIDE */}
            <View style={styles.left}>
                <View style={styles.iconBox}>
                    <Image
                        source={require('../assets/cart.png')}
                        style={styles.cartImage}
                    />
                </View>

                <View>
                    <Text style={styles.amount}>₹{totalAmount.toFixed(2)}</Text>
                    <Text style={styles.items}>
                        {totalQuantity} {totalQuantity === 1 ? 'item' : 'items'}
                    </Text>
                </View>
            </View>

            {/* RIGHT BUTTON */}
            <TouchableOpacity
                style={styles.button}
                onPress={() => navigation.navigate('cart')}
            >
                <Text style={styles.buttonText}>View cart</Text>
            </TouchableOpacity>

        </View>
    );
};

export default CartBar;

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 15,
        left: 15,
        right: 15,
        backgroundColor: '#2F6BFF',
        borderRadius: 18,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 12,
        elevation: 10,
    },

    left: {
        flexDirection: 'row',
        alignItems: 'center',
    },

    icon: {
        fontSize: 20,
        marginRight: 8,
        color: '#fff',
    },

    amount: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },

    items: {
        color: '#fff',
        fontSize: 12,
    },

    button: {
        backgroundColor: '#fff',
        paddingVertical: 6,
        paddingHorizontal: 14,
        borderRadius: 12,
    },

    buttonText: {
        color: '#2F6BFF',
        fontWeight: '600',
    },
    iconBox: {
        width: 40,
        height: 40,
        borderRadius: 10,
        backgroundColor: '#3E7BFF', // slightly lighter blue
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },

    cartImage: {
        width: 22,
        height: 22,
        resizeMode: 'contain',
        tintColor: '#fff', // makes icon white
    },
});