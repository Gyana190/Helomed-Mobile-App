import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import NetInfo from '@react-native-community/netinfo';

const NoInternet = () => {
    const [isConnected, setIsConnected] = useState(true);
    const [checking, setChecking] = useState(false);

    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener(state => {
            setIsConnected(state.isConnected);
        });

        return () => unsubscribe();
    }, []);


    const checkConnection = async () => {
        setChecking(true);

        const state = await NetInfo.fetch();

        setIsConnected(state.isConnected);

        setTimeout(() => {
            setChecking(false);
        }, 800); // small delay for UX
    };

    // ❌ If NO internet → FULL SCREEN OVERLAY
    if (!isConnected) {
        return (
            <View style={styles.overlay}>
                <Image
                    source={require('../assets/nointernet.jpg')}
                    style={styles.image}
                />
                <Text style={styles.title}>No Internet Connection</Text>
                <Text style={styles.subtitle}>
                    Please check your network and try again.
                </Text>
                <TouchableOpacity
                    style={styles.retryBtn}
                    onPress={checkConnection}
                    activeOpacity={0.8}
                >
                    {checking ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.retryText}>Retry</Text>
                    )}
                </TouchableOpacity>
            </View>
        );
    }

    return null;
};

export default NoInternet;

const styles = StyleSheet.create({
    overlay: {
        position: 'absolute',   // 🔥 IMPORTANT
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 9999,          // 🔥 IMPORTANT
        elevation: 10,
    },
    image: {
        width: 150,
        height: 150,
        resizeMode: 'contain',
        marginBottom: 20,
    },
    title: {
        fontSize: 18,
        fontWeight: '600',
        color: '#000',
    },
    subtitle: {
        fontSize: 14,
        color: '#777',
        marginTop: 8,
        textAlign: 'center',
    },
    retryBtn: {
        marginTop: 20,
        backgroundColor: '#276D94',
        paddingVertical: 12,
        paddingHorizontal: 30,
        borderRadius: 10,
    },
    retryText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '600',
    },
});