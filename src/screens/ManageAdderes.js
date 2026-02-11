import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    Image,
} from 'react-native';
import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';


const ManageAddress = () => {
    const navigation = useNavigation();
    const [showMenu, setShowMenu] = useState(false);

    // 🔹 Dummy static data (UI only)
    const profile = {
        shop_name: 'My Medical Store',
        full_address: '123, Main Street, Near City Mall, Mumbai',
        phone: '9876543210',
    };

    return (
        <ScrollView
            style={styles.scrollcontainer}
            contentContainerStyle={styles.contentContainer}
        >
            <SafeAreaView style={styles.container}>
                {/* HEADER */}
                <View style={styles.screenHeader}>
                    <TouchableOpacity>
                        <Image
                            source={require('../assets/back.png')}
                            style={styles.backButton}
                        />
                    </TouchableOpacity>
                    <Text style={styles.screenTitle}>Manage Address</Text>
                </View>

                <View style={styles.addcontainer}>
                    {/* ADD BUTTON */}
                    <TouchableOpacity style={styles.addButton}>
                        <Image
                            source={require('../assets/plusblue.png')}
                            style={{ width: 20, height: 20 }}
                        />
                        <Text style={styles.addButtonText}>Add another address</Text>
                    </TouchableOpacity>

                    <View style={styles.divider} />

                    {/* ADDRESS CARD */}
                    <View style={styles.addressContainer}>
                        <View style={styles.headerRow}>
                            <Text style={styles.titleText}>
                                {profile.shop_name}
                            </Text>

                            <TouchableOpacity onPress={() => setShowMenu(!showMenu)}>
                                <Image
                                    source={require('../assets/movevertical.png')}
                                    style={{ width: 20, height: 30 }}
                                />
                            </TouchableOpacity>

                            {/* MENU */}
                            {showMenu && (
                                <View style={styles.menuDropdown}>
                                    <TouchableOpacity
                                        style={styles.menuItem}
                                        onPress={() => {
                                            setShowMenu(false);
                                            navigation.navigate('Edit_address', {
                                                profileData: profile,
                                            });
                                        }}
                                    >
                                        <Text style={styles.menuText}>Edit</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={styles.menuItem}
                                        onPress={() => setShowMenu(false)}
                                    >
                                        <Text style={styles.menuText}>Delete</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>

                        <Text style={styles.addressLine}>
                            {profile.full_address}
                        </Text>

                        <Text style={styles.phoneLine}>
                            Ph: {profile.phone}
                        </Text>
                    </View>
                </View>
            </SafeAreaView>
        </ScrollView>
    );
};

export default ManageAddress;



const styles = StyleSheet.create({
    scrollcontainer: {
        flex: 1,
        backgroundColor: '#fff',
    },
    container: {
        paddingHorizontal: 2,
        flex: 1,
        paddingBottom: 30,
    },
    screenHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        marginTop: 20,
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
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    addButtonText: {
        color: '#2c7da0', // Professional blue color
        fontSize: 16,
        marginLeft: 10,
        fontWeight: '500',
    },
    divider: {
        height: 1,
        backgroundColor: '#f0f0f0',
        marginHorizontal: 15,
    },
    addressContainer: {
        padding: 20,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    titleText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    addressLine: {
        fontSize: 14,
        color: '#666',
        lineHeight: 20,
    },
    phoneLine: {
        fontSize: 14,
        color: '#666',
        marginTop: 4,
    },
    addcontainer: {
        marginTop: 60,
    },
    menuDropdown: {
        position: 'absolute',
        right: 0,
        top: 30,
        backgroundColor: 'white',
        borderRadius: 8,
        width: 120,
        elevation: 5, // Shadow for Android
        shadowColor: '#000', // Shadow for iOS
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        zIndex: 1000, // Make sure it sits on top
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    menuItem: {
        paddingVertical: 12,
        paddingHorizontal: 15,
    },
    menuText: {
        fontSize: 16,
        color: '#333',
    },
});
