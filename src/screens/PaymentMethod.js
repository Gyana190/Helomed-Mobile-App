import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BASE_URL from '../constant/Url';
import RazorpayCheckout from 'react-native-razorpay';
import AppToast from '../components/AppTost';

const PaymentMethod = () => {
    const route = useRoute();
    const navigation = useNavigation();

    const { selectedAddress, cartSummary, isPrescriptionUploaded, requiresPrescription, prescriptionUrl } = route.params || {};

    const [selectedPayment, setSelectedPayment] = useState(null);
    const [isChecked, setIsChecked] = useState(false);
    const [loading, setLoading] = useState(false);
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




    console.log("hgghffghg", cartSummary);
    console.log("Received URL:", prescriptionUrl);

    const placeOrder = async () => {
        if (loading) return;

        try {
            if (!selectedAddress?.id) {
                showToast('warning', 'Warning', 'Please select delivery address');
                return;
            }

            if (!selectedPayment) {
                showToast('warning', 'Warning', 'Please select payment method');
                return;
            }

            const token = await AsyncStorage.getItem('token');
            setLoading(true);

            const paymentMode = selectedPayment === 'cod' ? 1 : 2;

            const response = await axios.post(
                `${BASE_URL}order/checkout`,
                {
                    address_id: selectedAddress.id,
                    payment_mode: paymentMode,

                    prescription: requiresPrescription ? prescriptionUrl : null,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const orderData = response.data?.data[0];
            const razorpay = orderData?.razorpay_order;

            if (paymentMode === 1) {
                navigation.replace('order_placed', { orderData });
                return;
            }

            if (!razorpay?.razorpay_order_id) {
                showToast('error', 'Error', 'Payment initialization failed');
                return;
            }

            const options = {
                description: 'Order Payment',
                currency: razorpay.currency,
                key: razorpay.key_id,
                amount: razorpay.amount,
                name: 'Helomed',
                order_id: razorpay.razorpay_order_id,
                prefill: {
                    email: 'test@gmail.com',
                    contact: '9999999999',
                    name: 'Customer',
                },
                theme: { color: '#1f6fae' },
            };

            RazorpayCheckout.open(options)
                .then(async (data) => {
                    try {
                        const token = await AsyncStorage.getItem('token');

                        await axios.post(
                            `${BASE_URL}order/${orderData.id}/payment`,
                            {
                                payment_id: data.razorpay_payment_id,
                                payment_signature: data.razorpay_signature,
                            },
                            {
                                headers: {
                                    Authorization: `Bearer ${token}`,
                                },
                            }
                        );

                        navigation.replace('order_placed', {
                            orderData,
                            paymentId: data.razorpay_payment_id,
                        });

                    } catch (err) {
                        console.log("Verification Failed:", err.response?.data || err.message);
                        showToast('error', 'Error', 'Payment verification failed');
                    }
                })
                .catch((error) => {
                    console.log("Razorpay Error:", error);

                    if (error?.description !== 'Payment cancelled by user') {
                        showToast('error', 'Error', 'Payment failed');
                    }
                });

        } catch (error) {
            console.log("Checkout Error:", error.response?.data || error.message);
            showToast('error', 'Error', 'Unable to place order. Please try again.');
        } finally {
            setLoading(false);
        }
    };
    const itemTotal = cartSummary?.subtotal ?? 0;
    const mrpTotal = cartSummary?.totalMRP ?? 0;
    const totalSave = cartSummary?.discount ?? 0;
    const deliveryCharge = cartSummary?.deliveryFee ?? 0;
    const tax = cartSummary?.taxesAndFee ?? 0;

    const handlingFee =
        selectedPayment === 'cod'
            ? cartSummary?.cashHandlingFee ?? 0
            : 0;

    const baseAmount = cartSummary?.estimatedPayable ?? 0;

    const finalTotal =
        selectedPayment === 'cod'
            ? baseAmount + handlingFee
            : baseAmount;

    const getButtonText = () => {
        if (selectedPayment === 'Pay now') {
            return 'Continue';
        } else if (selectedPayment === 'cod') {
            return 'Confirm & Proceed';
        } else {
            return 'Proceed to Pay';
        }
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#f2f4f7' }}>

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Image
                        source={require('../assets/back.png')}
                        style={styles.backIcon}
                    />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Payment Method</Text>
            </View>

            <ScrollView contentContainerStyle={{ padding: 16 }}>

                {/* More Payment Options */}
                <Text style={styles.sectionTitle}>Payment Options</Text>

                <View style={styles.cardBox}>

                    {/* Net Banking */}
                    <TouchableOpacity
                        // style={styles.rowBetween}
                        // onPress={() => setSelectedPayment('Pay now')} (for enable oninepaynemt uncomment this)
                        style={[styles.rowBetween, { opacity: 0.4 }]} // faded UI
                        disabled={true} // disable click
                    >
                        <View>
                            <View style={styles.row}>
                                <Image
                                    source={require('../assets/bank.png')}
                                    style={styles.icon}
                                />
                                <Text style={styles.optionText}>Pay Now</Text>
                            </View>

                            {/* ✅ Green text under Pay Now */}
                            <Text style={styles.greenSubText}>
                                No extra charges
                            </Text>
                        </View>

                        <View style={styles.radioOuter}>
                            {selectedPayment === 'Pay now' && (
                                <View style={styles.radioInner} />
                            )}
                        </View>
                    </TouchableOpacity>


                    <View style={styles.divider} />

                    {/* Cash on Delivery */}
                    <TouchableOpacity
                        style={styles.rowBetween}
                        onPress={() => setSelectedPayment('cod')}
                    >
                        <View>
                            <View style={styles.row}>
                                <Image
                                    source={require('../assets/cashon develery.png')}
                                    style={styles.icon}
                                />
                                <Text style={styles.optionText}>Pay on Delivery</Text>
                            </View>

                            {/* ✅ Extra handling text */}
                            <Text style={styles.redSubText}>
                                Extra handling charges will be charged
                            </Text>
                        </View>

                        <View style={styles.radioOuter}>
                            {selectedPayment === 'cod' && (
                                <View style={styles.radioInner} />
                            )}
                        </View>
                    </TouchableOpacity>

                </View>
                {/* 🔹 BILL DETAILS */}
                <View style={styles.billContainer}>
                    <Text style={styles.billTitle}>Payment Details</Text>

                    <View style={styles.billRow}>
                        <Text style={styles.billLabel}>Item total</Text>
                        <Text style={styles.billValue}>₹ {itemTotal}</Text>
                    </View>

                    <View style={styles.billRow}>
                        <Text style={styles.billLabel}>MRP</Text>
                        <Text style={styles.billValue}>₹ {mrpTotal}</Text>
                    </View>

                    <View style={styles.billRow}>
                        <Text style={styles.billLabel}>Delivery charges</Text>
                        <Text style={styles.billValue}>
                            {deliveryCharge === 0 ? 'Free' : `₹ ${deliveryCharge}`}
                        </Text>
                    </View>

                    <View style={styles.billRow}>
                        <Text style={styles.billLabel}>Taxes and Fee</Text>
                        <Text style={styles.billValue}>₹ {(tax || 0).toFixed(2)}</Text>
                    </View>
                    {selectedPayment === 'cod' && (
                        <View style={styles.billRow}>
                            <Text style={styles.billLabel}>Handling Charges</Text>
                            <Text style={[styles.billValue, { color: 'red' }]}>
                                ₹ {handlingFee}
                            </Text>
                        </View>
                    )}
                    <View style={styles.billRow}>
                        <Text style={styles.billLabel}>Discount</Text>
                        <Text style={[styles.billValue, { color: '#2e7d32' }]}>
                            - ₹ {totalSave}
                        </Text>
                    </View>

                    <View style={styles.billDivider} />

                    <View style={styles.billRow}>
                        <Text style={[styles.billLabel, { fontWeight: 'bold' }]}>
                            Total Amount
                        </Text>
                        <Text style={[styles.billValue, { fontWeight: 'bold' }]}>
                            ₹ {finalTotal}
                        </Text>
                    </View>
                </View>
                {/* 🔹 Terms & Conditions */}
                <View style={styles.termsContainer}>
                    <TouchableOpacity
                        style={styles.checkboxRow}
                        onPress={() => setIsChecked(!isChecked)}
                        activeOpacity={0.8}
                    >
                        <View style={styles.checkbox}>
                            {isChecked && <View style={styles.checkboxInner} />}
                        </View>

                        <Text style={styles.termsText}>
                            By proceeding, you agree to our{' '}
                            <Text style={styles.linkText}>T&C</Text>,{' '}
                            <Text style={styles.linkText}>Privacy</Text> and{' '}
                            <Text style={styles.linkText}>Cancellation Policy</Text>.
                        </Text>
                    </TouchableOpacity>
                </View>

            </ScrollView>

            {/* Bottom Section */}
            <View style={styles.bottomContainer}>
                <Text style={styles.amount}>₹ {finalTotal}</Text>

                <TouchableOpacity
                    style={[
                        styles.payButton,
                        {
                            backgroundColor:
                                selectedPayment && isChecked && !loading ? '#1f6fae' : '#999',
                        },
                    ]}
                    disabled={!selectedPayment || !isChecked || loading}
                    onPress={placeOrder}
                >
                    <Text style={styles.payText}>{getButtonText()}</Text>
                </TouchableOpacity>
            </View>

            <AppToast
                visible={toast.visible}
                type={toast.type}
                title={toast.title}
                message={toast.message}
                onHide={() => setToast(prev => ({ ...prev, visible: false }))}
            />

        </SafeAreaView>
    );
};

export default PaymentMethod;

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 56,
        paddingHorizontal: 16,
        backgroundColor: '#fff',
    },
    backIcon: { width: 20, height: 20 },
    headerTitle: { fontSize: 16, fontWeight: 'bold', marginLeft: 16 },

    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginVertical: 10,
        color: '#555',
    },

    cardBox: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 12,
        marginBottom: 16,
        elevation: 2,
    },
    addcardBox: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 12,
        marginBottom: 16,
        elevation: 6,
    },

    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },

    rowBetween: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    icon: {
        width: 30,
        height: 30,
        marginRight: 12,
        resizeMode: 'contain',
    },
    arrow: {
        width: 14,
        height: 14,
        resizeMode: 'contain',
    },

    radio: {
        width: 18,
        height: 18,
        resizeMode: 'contain',
    },

    divider: {
        height: 1,
        backgroundColor: '#eee',
        marginVertical: 10,
    },

    bottomContainer: {
        backgroundColor: '#fff',
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    amount: {
        fontSize: 16,
        fontWeight: 'bold',
    },

    viewBill: {
        fontSize: 12,
        color: '#6c63ff',
        marginTop: 2,
    },

    payButton: {
        backgroundColor: '#999',
        paddingVertical: 12,
        paddingHorizontal: 25,
        borderRadius: 6,
    },

    payText: {
        color: '#fff',
        fontWeight: '600',
    },
    radioOuter: {
        width: 18,
        height: 18,
        borderRadius: 9,
        borderWidth: 2,
        borderColor: '#6c63ff',
        justifyContent: 'center',
        alignItems: 'center',
    },

    radioInner: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#6c63ff',
    },
    optionText: {
        fontSize: 14,
        color: '#000',
    },
    cardIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12,
    },

    cardIcon: {
        width: 22,
        height: 22,
        resizeMode: "contain",
    },

    addCardText: {
        fontSize: 14,
        color: "#555",
    },
    billContainer: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 14,
        elevation: 2,
    },

    billTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 8,
    },

    billRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginVertical: 3,
    },

    billLabel: {
        fontSize: 12,
        color: '#555',
    },

    billValue: {
        fontSize: 12,
        fontWeight: '600',
    },

    billDivider: {
        height: 1,
        backgroundColor: '#ddd',
        marginVertical: 6,
    },

    bottomContainer: {
        backgroundColor: '#fff',
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    amount: {
        fontSize: 16,
        fontWeight: 'bold',
    },

    payButton: {
        backgroundColor: '#999',
        paddingVertical: 12,
        paddingHorizontal: 25,
        borderRadius: 6,
    },

    payText: {
        color: '#fff',
        fontWeight: '600',
    },
    termsContainer: {
        marginTop: 15,
        padding: 12,
        backgroundColor: '#fff',
        borderRadius: 10,
    },

    checkboxRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },

    checkbox: {
        width: 18,
        height: 18,
        borderWidth: 1.5,
        borderColor: '#1f6fae',
        marginRight: 8,
        marginTop: 3,
        justifyContent: 'center',
        alignItems: 'center',
    },

    checkboxInner: {
        width: 10,
        height: 10,
        backgroundColor: '#1f6fae',
    },

    termsText: {
        flex: 1,
        fontSize: 12,
        color: '#555',
    },

    linkText: {
        color: '#1f6fae',
        textDecorationLine: 'underline',
    },
    greenSubText: {
        fontSize: 11,
        color: '#2e7d32',
        marginLeft: 42,
        marginTop: 4,
    },
    redSubText: {
        fontSize: 11,
        color: 'red',
        marginLeft: 42,
        marginTop: 4,
    },

});
