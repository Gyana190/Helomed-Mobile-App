import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    ActivityIndicator,
    Alert,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import BASE_URL, { S3_BASE_URL } from '../constant/Url';
import AsyncStorage from '@react-native-async-storage/async-storage';
import PrescriptionViewModal from '../components/PrescriptionViewModal';

const MyPrescription = () => {
    const navigation = useNavigation();
    const [prescriptions, setPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState('');
    const [isViewerVisible, setIsViewerVisible] = useState(false);
    const [deletingId, setDeletingId] = useState(null);


    // 🔥 Static Data (same like API response structure)
    //   const prescriptions = [
    //     {
    //       id: 1,
    //       image: require('../assets/prescription.png'),
    //       description:
    //         'Paracetamol 500mg – Take 1 tablet twice daily after meals for 5 days. Stay hydrated and avoid cold foods.',
    //     },
    //     {
    //       id: 2,
    //       image: require('../assets/prescription.png'),
    //       description:
    //         'Pain relief medicine. Take after meals if you feel pain.',
    //     },
    //     {
    //       id: 3,
    //       image: require('../assets/prescription.png'),
    //       description:
    //         'Medicine for acidity and stomach issues. Take before breakfast daily.',
    //     },
    //   ];

    const getProfile = async () => {
        try {
            const token = await AsyncStorage.getItem('token');

            const res = await axios.get(`${BASE_URL}user/profile`, {
                headers: {
                    Authorization: `Bearer ${token}`, // ✅ IMPORTANT
                },
            });

            if (res.data.success) {
                setPrescriptions(res.data.data.prescriptions);
            }
        } catch (error) {
            console.log('Error:', error.response?.data || error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getProfile();
    }, []);

    const getPrescriptionImageUrl = prescriptionPath => {
        if (!prescriptionPath) {
            return '';
        }

        if (prescriptionPath.startsWith('http')) {
            return prescriptionPath;
        }

        return `${S3_BASE_URL}${prescriptionPath}`;
    };

    const openViewer = imageUrl => {
        if (!imageUrl) {
            return;
        }

        setSelectedImage(imageUrl);
        setIsViewerVisible(true);
    };

    const closeViewer = () => {
        setIsViewerVisible(false);
        setSelectedImage('');
    };

    const deletePrescription = async prescriptionId => {
        try {
            setDeletingId(prescriptionId);
            const token = await AsyncStorage.getItem('token');

            await axios.delete(`${BASE_URL}user/prescription/${prescriptionId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setPrescriptions(prev =>
                prev.filter(item => String(item.id) !== String(prescriptionId)),
            );
        } catch (error) {
            Alert.alert('Delete Failed', 'Unable to delete prescription. Please try again.');
            console.log('Delete prescription error:', error.response?.data || error.message);
        } finally {
            setDeletingId(null);
        }
    };

    const handleDeletePrescription = prescriptionId => {
        Alert.alert(
            'Delete Prescription',
            'Are you sure you want to delete this prescription?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => deletePrescription(prescriptionId),
                },
            ],
        );
    };


    return (
        <ScrollView style={styles.container}>
            {/* Header */}
            <View style={styles.screenHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Image
                        source={require('../assets/back.png')}
                        style={styles.backButton}
                    />
                </TouchableOpacity>
                <Text style={styles.screenTitle}>My Prescriptions</Text>
            </View>

            {/* Static List */}
            {/* Loader */}
            {loading && <ActivityIndicator size="large" style={{ marginTop: 20 }} />}

            {/* List */}
            {!loading &&
                prescriptions.map(item => {
                    const imageUrl = getPrescriptionImageUrl(item.prescription_url);

                    return (
                        <View key={item.id} style={styles.card}>
                            {/* ✅ Image from API */}
                            <Image
                                source={{ uri: imageUrl }}
                                style={styles.cardImage}
                            />

                            {/* ✅ Description */}
                            <Text style={styles.cardText}>
                                {item.description}
                            </Text>

                            <View style={styles.actionButtons}>
                                {/* Eye Button */}
                                <TouchableOpacity
                                    style={styles.eyeButton}
                                    onPress={() => openViewer(imageUrl)}
                                >
                                    <Image
                                        source={require('../assets/eye.png')}
                                        style={styles.eyeIcon}
                                    />
                                </TouchableOpacity>

                                {/* Delete Button */}
                                <TouchableOpacity
                                    style={styles.deleteButton}
                                    onPress={() => handleDeletePrescription(item.id)}
                                    disabled={deletingId === item.id}
                                >
                                    {deletingId === item.id ? (
                                        <ActivityIndicator size="small" color="#E53935" />
                                    ) : (
                                        <Image
                                            source={require('../assets/deletecart.png')}
                                            style={styles.deleteIcon}
                                        />
                                    )}
                                </TouchableOpacity>
                            </View>
                        </View>
                    );
                })}

            {/* Empty State */}
            {!loading && prescriptions.length === 0 && (
                <Text style={{ textAlign: 'center', marginTop: 20 }}>
                    No Prescriptions Found
                </Text>
            )}

            <PrescriptionViewModal
                visible={isViewerVisible}
                imageUrl={selectedImage}
                onClose={closeViewer}
            />
        </ScrollView>
    );
};

export default MyPrescription;


export const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },

    screenHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        padding: 10,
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

    card: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 16,
        marginVertical: 8,
        padding: 10,
        borderRadius: 12,
        backgroundColor: '#F4F6F8',
        borderColor: '#6babda',
        borderWidth: 1,
    },

    cardImage: {
        width: 55,
        height: 55,
        borderRadius: 10,
    },

    cardText: {
        flex: 1,
        marginHorizontal: 10,
        fontSize: 13,
        color: '#333',
    },

    eyeButton: {
        padding: 6,
    },

    actionButtons: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },

    eyeIcon: {
        width: 22,
        height: 22,
        tintColor: '#2F80ED',
    },

    deleteButton: {
        padding: 6,
    },

    deleteIcon: {
        width: 22,
        height: 22,
        // tintColor: '#E53935',
    },
});