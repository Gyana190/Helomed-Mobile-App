import React, { useState, useEffect, useMemo } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';

/* 🔹 DUMMY PRODUCTS */
const PRODUCTS = [
    {
        id: 1,
        name: 'Paracetamol 650',
        category: 'medicine',
        composition: 'Acetaminophen 650mg',
        company: 'Cipla',
        image: require('../assets/noimage.png'),
    },
    {
        id: 2,
        name: 'Azithromycin',
        category: 'medicine',
        composition: 'Azithromycin 250mg',
        company: 'Sun Pharma',
        image: require('../assets/noimage.png'),
    },
    {
        id: 3,
        name: 'Cetirizine',
        category: 'supplement',
        composition: 'Cetirizine 10mg',
        company: 'Dr Reddy’s',
        image: require('../assets/noimage.png'),
    },
    {
        id: 4,
        name: 'Ibuprofen',
        category: 'medicine',
        composition: 'Ibuprofen 400mg',
        company: 'Abbott',
        image: require('../assets/noimage.png'),
    },
];

const MedicinesSupplements = () => {
    const navigation = useNavigation();
    const route = useRoute();

    /* 🔧 FIX 1: SAFE PARAMS */
    const categoryId = route.params?.categoryId;
    const categories = route.params?.categories ?? [];

    /* 🔧 FIX 2: SAFE INITIAL CATEGORY */
    const defaultCategory = useMemo(() => {
        if (!categories.length) return null;
        return (
            categories.find(cat => cat.id === categoryId) || categories[0]
        );
    }, [categories, categoryId]);

    /* 🔧 FIX 3: ACTIVE CATEGORY STATE */
    const [activeCategory, setActiveCategory] = useState(
        defaultCategory?.type || '',
    );

    /* 🔧 FIX 4: UPDATE WHEN PARAMS CHANGE */
    useEffect(() => {
        if (defaultCategory?.type) {
            setActiveCategory(defaultCategory.type);
        }
    }, [defaultCategory]);

    /* 🔧 FIX 5: HEADER TITLE — ALWAYS DERIVED FROM ACTIVE CATEGORY */
    const headerTitle = useMemo(() => {
        const current = categories.find(cat => cat.type === activeCategory);
        return current?.title || 'Products';
    }, [activeCategory, categories]);

    /* 🔧 FIX 6: FILTER PRODUCTS */
    const filteredProducts = PRODUCTS.filter(
        item => item.category === activeCategory,
    );

    const ProductCard = ({ item }) => (
        <View style={styles.medicincard}>
            <View style={styles.imageSection}>
                <Image source={item.image} style={styles.productImage} />
            </View>

            <Text style={styles.productName} numberOfLines={2}>
                {item.name}
            </Text>
            <Text style={styles.mrpText}>{item.composition}</Text>
            <Text style={styles.priceText}>{item.company}</Text>

            <View style={styles.actionRow}>
                <TouchableOpacity style={styles.actionBtn}>
                    <Image
                        source={require('../assets/Add2.png')}
                        style={styles.actionIcon}
                    />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                {/* 🔹 HEADER */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Image
                            source={require('../assets/back.png')}
                            style={styles.backIcon}
                        />
                    </TouchableOpacity>

                    {/* 🔧 FIX 7: TITLE NOW ALWAYS UPDATES */}
                    <Text style={styles.headerTitle} numberOfLines={1}>
                        {headerTitle}
                    </Text>
                </View>

                {/* 🔹 SEARCH */}
                <View style={styles.searchContainerOuter}>
                    <View style={styles.searchRow}>
                        <View style={styles.searchBarContainer}>
                            <Image
                                source={require('../assets/search.png')}
                                style={styles.searchIcon}
                            />
                            <TextInput
                                style={styles.searchInput}
                                placeholder="Search here..."
                                placeholderTextColor="#999"
                            />
                        </View>

                        <TouchableOpacity style={styles.addButton}>
                            <Image
                                source={require('../assets/plus.png')}
                                style={styles.plusIcon}
                            />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* 🔹 CATEGORY LIST */}
                <View style={{ height: 100, marginVertical: 10 }}>
                    <FlatList
                        data={categories}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        keyExtractor={item => item.id.toString()}
                        contentContainerStyle={{ paddingHorizontal: 16 }}
                        ItemSeparatorComponent={() => <View style={{ width: 15 }} />}
                        renderItem={({ item }) => {
                            const isActive = activeCategory === item.type;

                            return (
                                <TouchableOpacity
                                    onPress={() => setActiveCategory(item.type)}
                                    style={styles.categoryWrapper}
                                >
                                    <View
                                        style={[
                                            styles.categoryCircle,
                                            isActive && styles.activeCategoryCircle,
                                        ]}
                                    >
                                        <Image
                                            source={item.image}
                                            style={styles.categoryImage}
                                            resizeMode="contain"
                                        />
                                    </View>
                                </TouchableOpacity>
                            );
                        }}
                    />
                </View>

                {/* 🔹 PRODUCT GRID */}
                <FlatList
                    data={filteredProducts}
                    numColumns={2}
                    keyExtractor={item => item.id.toString()}
                    renderItem={({ item }) => <ProductCard item={item} />}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.listPadding}
                    columnWrapperStyle={styles.columnWrapper}
                />
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default MedicinesSupplements;


const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    backIcon: { width: 20, height: 20 },
    headerTitle: { fontSize: 14, fontWeight: '600', marginLeft: 10 },

    searchContainerOuter: {
        paddingHorizontal: 16,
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

    categoryCircle: {
        width: 85,
        height: 85,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    categoryImage: { width: 70, height: 70 },

    activeCategoryCircle: {
        backgroundColor: '#EAF4FA',
        borderWidth: 2,
        borderColor: '#276D94',
    },
    activeCategoryImage: {
        transform: [{ scale: 1.05 }],
    },

    listPadding: { paddingBottom: 20 },
    columnWrapper: {
        justifyContent: 'space-between',
        paddingHorizontal: 16,
    },

    medicincard: {
        backgroundColor: '#F2F2F2',
        width: '48%',
        borderRadius: 15,
        marginBottom: 15,
        padding: 10,
    },
    imageSection: {
        alignItems: 'center',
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
    mrpText: {
        fontSize: 11,
        color: '#999',
        marginTop: 4,
    },
    priceText: {
        fontSize: 11,
        color: '#999',
        marginTop: 2,
    },
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: 5,
    },
    actionBtn: {
        width: 28,
        height: 28,
    },
    actionIcon: {
        width: 28,
        height: 28,
    },
    categoryWrapper: {
        justifyContent: 'center',
        alignItems: 'center',
    },
});
