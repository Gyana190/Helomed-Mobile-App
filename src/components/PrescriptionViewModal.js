import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Linking,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const PrescriptionViewModal = ({ visible, imageUrl, onClose }) => {
    const [loading, setLoading] = useState(false);

    const handleDownloadPress = async () => {
        if (!imageUrl) {
            Alert.alert('No Image', 'Image URL not available for download.');
            return;
        }

        try {
            const canOpen = await Linking.canOpenURL(imageUrl);

            if (!canOpen) {
                Alert.alert('Download Failed', 'Unable to open image URL.');
                return;
            }

            await Linking.openURL(imageUrl);
            Alert.alert('Download', 'Image opened. Use your browser options to save it.');
        } catch (error) {
            Alert.alert('Download Failed', 'Could not open image for download.');
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <TouchableOpacity
                    style={styles.backdrop}
                    activeOpacity={1}
                    onPress={onClose}
                />

                <View style={styles.card}>
                    <View style={styles.actionsRow}>
                        <TouchableOpacity
                            style={styles.downloadButton}
                            onPress={handleDownloadPress}
                        >
                            <Image
                                source={require('../assets/download.png')}
                                style={styles.downloadIcon}
                            />
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                            {/* <Text style={styles.closeText}>X</Text> */}
                            <Image
                                source={require('../assets/close.png')}
                                style={styles.downloadIcon}
                            />
                        </TouchableOpacity>
                    </View>

                    {imageUrl ? (
                        <View style={styles.imageWrapper}>
                            {loading && (
                                <ActivityIndicator
                                    size="large"
                                    color="#2F80ED"
                                    style={styles.loader}
                                />
                            )}

                            <Image
                                source={{ uri: imageUrl }}
                                style={styles.image}
                                resizeMode="contain"
                                onLoadStart={() => setLoading(true)}
                                onLoadEnd={() => setLoading(false)}
                            />
                        </View>
                    ) : (
                        <Text style={styles.emptyText}>No prescription image available.</Text>
                    )}
                </View>
            </View>
        </Modal>
    );
};

export default PrescriptionViewModal;

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 16,
    },
    backdrop: {
        ...StyleSheet.absoluteFill,
        backgroundColor: 'rgba(0,0,0,0.58)',
    },
    card: {
        width: '100%',
        maxHeight: '78%',
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 12,
        overflow: 'hidden',
    },
    actionsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    downloadButton: {
        width: 30,
        height: 30,
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#EDF2F7',
    },
    downloadIcon: {
        width: 16,
        height: 16,
        // tintColor: '#2E3A46',
    },
    closeButton: {
        width: 30,
        height: 30,
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#EDF2F7',
    },
    closeText: {
      height:10,
        width:10,
    },
    imageWrapper: {
        marginTop: 8,
        minHeight: 240,
        justifyContent: 'center',
    },
    loader: {
        position: 'absolute',
        alignSelf: 'center',
        zIndex: 1,
    },
    image: {
        width: '100%',
        height: 420,
    },
    emptyText: {
        marginTop: 20,
        textAlign: 'center',
        color: '#616D78',
        fontSize: 14,
    },
});
