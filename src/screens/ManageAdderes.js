import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    Image,
    ActivityIndicator,
} from 'react-native';
import React, { useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BASE_URL from '../constant/Url';
import AppToast from '../components/AppTost';

const ManageAddress = () => {
    const navigation = useNavigation();
    const route = useRoute();

    const [addressData, setAddressData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openMenuIndex, setOpenMenuIndex] = useState(null);
    const [toast, setToast] = useState({
        visible: false,
        type: 'success',
        title: '',
        message: '',
    });

    const showToast = (type, title, message) => {
        setToast({
            visible: true,
            type,
            title,
            message,
        });
    };

    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            fetchAddress();
        });

        return unsubscribe;
    }, [navigation]);

    const fetchAddress = async () => {
        try {
            setLoading(true);

            const token = await AsyncStorage.getItem('token');

            const response = await axios.get(
                `${BASE_URL}user-address/address`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            console.log('ADDRESS API RESPONSE:', response.data);

            let addresses = [];

            if (Array.isArray(response.data)) {
                addresses = response.data;
            } else if (Array.isArray(response.data?.data)) {
                addresses = response.data.data;
            } else if (Array.isArray(response.data?.address)) {
                addresses = response.data.address;
            } else {
                addresses = [];
            }

            setAddressData(addresses);
        } catch (error) {
            console.log(
                'Address Fetch Error:',
                error.response?.data || error.message
            );
            setAddressData([]);
            showToast('error', 'Error', 'Unable to fetch addresses');
        } finally {
            setLoading(false);
        }
    };


    const handleDeleteAddress = async (id) => {
        try {
            const token = await AsyncStorage.getItem('token');

            const response = await axios.delete(
                `${BASE_URL}user-address/address/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.data?.success) {
                setAddressData((prev) =>
                    prev.filter((item) => item.id !== id)
                );
                setOpenMenuIndex(null);
                showToast('success', 'Success', 'Address deleted successfully');
            } else {
                showToast('error', 'Error', 'Unable to delete address');
            }
        } catch (error) {
            console.log(
                'Delete Error:',
                error.response?.data || error.message
            );
            showToast('error', 'Error', 'Unable to delete address');
        }
    };




    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
            <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>

                {/* HEADER */}
                <View style={styles.screenHeader}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Image
                            source={require('../assets/back.png')}
                            style={styles.backButton}
                        />
                    </TouchableOpacity>

                    <Text style={styles.screenTitle}>Manage Address</Text>
                </View>

                {/* ADD BUTTON */}
                <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => navigation.navigate('Edit_address')}
                >
                    <Image
                        source={require('../assets/plusblue.png')}
                        style={{ width: 20, height: 20 }}
                    />
                    <Text style={styles.addButtonText}>
                        Add another address
                    </Text>
                </TouchableOpacity>

                <View style={styles.divider} />

                {/* LOADING */}
                {loading && (
                    <ActivityIndicator
                        size="large"
                        color="#2c7da0"
                        style={{ marginTop: 30 }}
                    />
                )}

                {/* EMPTY STATE */}
                {!loading && addressData.length === 0 && (
                    <Text style={styles.emptyText}>
                        No address found
                    </Text>
                )}

                {/* ADDRESS LIST */}
                {/* ADDRESS LIST */}
                {!loading &&
                    addressData.map((item, index) => (
                        <TouchableOpacity
                            key={item.address_id || index}
                            style={styles.addressCard}
                            activeOpacity={0.7}
                            onPress={async () => {
                                try {
                                    if (route.params?.selectionMode) {
                                        await AsyncStorage.setItem(
                                            'selected_address',
                                            JSON.stringify(item)
                                        );

                                        navigation.goBack(); // ✅ Only go back if opened from Cart
                                    }
                                } catch (error) {
                                    console.log('Address Save Error:', error);
                                    showToast('error', 'Error', 'Unable to select address');
                                }
                            }}
                        >
                            {/* TOP ROW */}
                            <View style={styles.headerRow}>
                                <Text style={styles.titleText}>
                                    {item.address_type || 'Address'}
                                </Text>

                                <TouchableOpacity
                                    onPress={() =>
                                        setOpenMenuIndex(
                                            openMenuIndex === index ? null : index
                                        )
                                    }
                                >
                                    <Image
                                        source={require('../assets/movevertical.png')}
                                        style={{ width: 20, height: 20 }}
                                    />
                                </TouchableOpacity>
                            </View>

                            {/* MENU DROPDOWN */}
                            {openMenuIndex === index && (
                                <View style={styles.menuDropdown}>
                                    <TouchableOpacity
                                        style={styles.menuItem}
                                        onPress={() => {
                                            setOpenMenuIndex(null);
                                            navigation.navigate('Edit_address', {
                                                address_id: item.id,
                                                phone: item.phone,
                                            });
                                        }}
                                    >
                                        <Text style={styles.menuText}>Edit</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={styles.menuItem}
                                        onPress={() => {
                                            setOpenMenuIndex(null);
                                            handleDeleteAddress(item.id);
                                        }}
                                    >
                                        <Text style={[styles.menuText, { color: 'red' }]}>
                                            Delete
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            )}

                            {/* ADDRESS DETAILS */}
                            <Text style={styles.addressLine}>
                                {item.full_address}
                            </Text>

                            <Text style={styles.phoneLine}>
                                Ph: {item.phone}
                            </Text>

                            <View style={styles.divider} />
                        </TouchableOpacity>
                    ))}

            </ScrollView>

            <AppToast
                visible={toast.visible}
                type={toast.type}
                title={toast.title}
                message={toast.message}
                onHide={() => setToast((prev) => ({ ...prev, visible: false }))}
            />
        </SafeAreaView>
    );
};

export default ManageAddress;

const styles = StyleSheet.create({
    screenHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        marginTop: 15,
        marginBottom: 15,
    },
    backButton: {
        width: 20,
        height: 20,
    },
    screenTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 15,
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    addButtonText: {
        color: '#2c7da0',
        fontSize: 16,
        marginLeft: 10,
        fontWeight: '500',
    },
    divider: {
        height: 1,
        backgroundColor: '#eee',
        marginHorizontal: 15,
        marginTop: 10,
    },
    addressCard: {
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    titleText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    addressLine: {
        fontSize: 14,
        color: '#666',
        marginTop: 8,
    },
    phoneLine: {
        fontSize: 14,
        color: '#666',
        marginTop: 4,
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 40,
        fontSize: 16,
        color: '#999',
    },
    menuDropdown: {
        marginTop: 8,
        backgroundColor: '#f8f8f8',
        borderRadius: 8,
        overflow: 'hidden',
    },
    menuItem: {
        paddingVertical: 12,
        paddingHorizontal: 15,
    },
    menuText: {
        fontSize: 14,
        color: '#333',
    },
});
