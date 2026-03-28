import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    Image,
    ImageBackground,
} from 'react-native';
import React from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';

const DiabeticEssential = () => {
    const navigation = useNavigation();
    const route = useRoute();

    const { data = [], title = 'Diabetic Essential' } = route.params || {};
    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* ===== Header ===== */}
            <View style={styles.screenHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Image
                        source={require('../assets/back.png')}
                        style={styles.backButton}
                    />
                </TouchableOpacity>

                <Text style={styles.screenTitle}>{title}</Text>
                <View style={{ width: 20 }} />
            </View>

            {/* ===== Product Grid ===== */}
            <View style={styles.gridWrapper}>
                {data.map(item => (
                    <View key={item.id} style={styles.card}>
                        {/* Discount Badge */}
                        <View style={styles.badgeWrapper}>
                            <ImageBackground
                                source={require('../assets/quantity.png')}
                                style={styles.badgeBg}
                                resizeMode="contain"
                            >
                                <Text style={styles.badgeTop}>
                                    {item.discount?.split('%')[0]}%
                                </Text>
                                <Text style={styles.badgeBottom}>Off</Text>
                            </ImageBackground>
                        </View>

                        {/* Product Image */}
                        <Image source={item.image} style={styles.productImage} />

                        {/* Name */}
                        <Text numberOfLines={2} style={styles.productName}>
                            {item.name}
                        </Text>

                        {/* Price */}
                        <Text style={styles.mrp}>₹ {item.mrp}</Text>
                        <Text style={styles.price}>₹ {item.price}</Text>

                        {/* Button */}
                        <TouchableOpacity style={styles.addBtn}>
                            <Text style={styles.addText}>ADD</Text>
                        </TouchableOpacity>
                    </View>
                ))}
            </View>
        </ScrollView>
    );
};


export default DiabeticEssential;


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },

    screenHeader: {
        marginTop: 20,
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

    gridWrapper: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        marginTop: 10,
    },

    card: {
        width: '47%',
        backgroundColor: '#FFF',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E6E6E6',
        padding: 12,
        marginBottom: 16,
    },

    badgeWrapper: {
        alignSelf: 'flex-start',
        marginBottom: -20,
        zIndex: 1,
    },

    badgeBg: {
        height: 45,
        width: 45,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: -13,
    },

    badgeTop: {
        color: '#FFF',
        fontSize: 10,
        fontWeight: 'bold',
    },

    badgeBottom: {
        color: '#FFF',
        fontSize: 9,
    },

    productImage: {
        height: 90,
        width: '100%',
        resizeMode: 'contain',
        marginTop: 16,
    },

    productName: {
        fontSize: 12,
        fontWeight: '500',
        color: '#000',
        marginTop: 8,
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
        fontSize: 13,
        fontWeight: '600',
    },
});
