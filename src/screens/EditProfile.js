import React, { useEffect, useState } from 'react';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    View,
    Text,
    TouchableOpacity,
    Image,
    StyleSheet,
    TextInput,
    ScrollView,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import BASE_URL from '../constant/Url';



const EditProfile = () => {
    const navigation = useNavigation();
    const [profile, setProfile] = useState({
        name: '',
        email: '',
        phone: '',
        profile_picture: null,
    });

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            setLoading(true);

            const token = await AsyncStorage.getItem('token');

            const response = await axios.get(
                `${BASE_URL}user/profile`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = response.data?.data;

            setProfile({
                name: data?.name || '',
                email: data?.email || '',
                phone: data?.phone || '',
                profile_picture: data?.profile_picture,
            });

        } catch (error) {
            console.log('Profile error:', error.response?.data || error.message);
        } finally {
            setLoading(false);
        }
    };


  const handleUpdateProfile = async () => {
    // ✅ Prevent double click
    if (loading) return;

    // ✅ Validation
    if (!profile.name.trim()) {
        alert("Name is required");
        return;
    }

    if (!profile.email.includes("@")) {
        alert("Enter valid email");
        return;
    }

    try {
        setLoading(true);

        const token = await AsyncStorage.getItem('token');

        const response = await axios.put(
            `${BASE_URL}user/profile`,
            {
                name: profile.name,
                email: profile.email,
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        console.log("Update success:", response.data);

        alert("Profile updated successfully");

        navigation.goBack();

    } catch (error) {
        console.log("Update error:", error.response?.data || error.message);
        alert("Failed to update profile");
    } finally {
        setLoading(false);
    }
};

    return (
        <ScrollView
            style={styles.scrollcontainer}
            contentContainerStyle={styles.contentContainer}
        >
            <SafeAreaView style={styles.container}>

                {/* Header */}
                <View style={styles.screenHeader}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Image
                            source={require('../assets/back.png')}
                            style={styles.backButton}
                        />
                    </TouchableOpacity>
                    <Text style={styles.screenTitle}>Edit Profile</Text>
                </View>

                {/* Profile Section */}
                <View style={styles.profileWrapper}>
                    <View style={styles.profileCircle}>
                        <Image
                            source={
                                profile?.profile_picture
                                    ? { uri: `https://helomed.s3.ap-south-2.amazonaws.com/${profile.profile_picture}` }
                                    : require('../assets/profilep.png')
                            }
                            style={styles.profileImage}
                        />
                    </View>

                    <TouchableOpacity style={styles.editIcon}>
                        <Image
                            source={require('../assets/blueedit.png')}
                            style={styles.editPng}
                        />
                    </TouchableOpacity>
                </View>

                {/* Form */}
                <View style={styles.form}>

                    {/* Full Name */}
                    <View style={styles.field}>
                        <Text style={styles.label}>Full Name</Text>
                        <TextInput
                            value={profile.name}
                            onChangeText={(text) => setProfile({ ...profile, name: text })}
                            style={styles.input}
                        />
                    </View>

                    {/* Email */}
                    <View style={styles.field}>
                        <Text style={styles.label}>Email</Text>
                        <TextInput
                            value={profile.email}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            onChangeText={(text) => setProfile({ ...profile, email: text })}
                            style={styles.input}
                        />
                    </View>

                    {/* Mobile */}
                    <View style={styles.field}>
                        <Text style={styles.label}>Mobile Number</Text>
                        <TextInput
                            value={profile.phone}
                            editable={false}
                            style={[styles.input, { color: '#999' }]}
                        />
                    </View>
                </View>

                {/* Save Button */}
                <TouchableOpacity
                    style={[
                        styles.saveButton,
                        { opacity: loading ? 0.7 : 1 }
                    ]}
                    onPress={handleUpdateProfile}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.saveText}>Save Changes</Text>
                    )}
                </TouchableOpacity>
            </SafeAreaView>
        </ScrollView>
    );
};
export default EditProfile

const styles = StyleSheet.create({
    scrollcontainer: {
        flex: 1,
        backgroundColor: '#fff',
    },
    container: {
        paddingHorizontal: 20,
        flex: 1,
        paddingBottom: 30,
    },
    screenHeader: {
        flexDirection: 'row',
        alignItems: 'center',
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
    profileWrapper: {
        alignItems: 'center',
        marginTop: 50,
    },
    profileCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#ffffff',
        justifyContent: 'center',
        alignItems: 'center',
        borderColor: '#005A8D',
        borderWidth: 1,
    },
    profileImage: {
        width: 103,
        height: 103,
        borderRadius: 35,
    },
    editIcon: {
        marginTop: -30,
        marginLeft: 70,
    },
    editPng: {
        width: 35,
        height: 35,
    },
    form: {
        marginTop: 30,
    },
    field: {
        marginBottom: 25,
    },
    label: {
        fontSize: 12,
        color: '#888',
        marginBottom: 6,
    },
    input: {
        fontSize: 14,
        color: '#000',
        paddingVertical: 6,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E5E5',
    },
    saveButton: {
        marginTop: 40,
        backgroundColor: '#2E6F95',
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
    },
    saveText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    contentContainer: {
        flexGrow: 1,
    },
});