import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  ActivityIndicator,
  Linking,
  Platform,
} from 'react-native';
import MapView, {
  Marker,
  Polyline,
  PROVIDER_GOOGLE,
  AnimatedRegion,
} from 'react-native-maps';
import { useNavigation, useRoute } from '@react-navigation/native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BASE_URL from '../constant/Url';

const TRACK_POLL_INTERVAL_MS = 5000;
const RIDER_MARKER_ANIMATION_MS = 4000;

const toMapCoordinate = location => {
  if (!location) {
    return null;
  }

  const latitude = Number(location.latitude);
  const longitude = Number(location.longitude);

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return null;
  }

  return { latitude, longitude };
};

const formatCurrency = value => {
  const amount = Number(value);
  if (!Number.isFinite(amount)) {
    return '₹ 0.00';
  }
  return `₹ ${amount.toFixed(2)}`;
};

const safeDateText = value => {
  if (!value || typeof value !== 'string') {
    return '--';
  }

  if (value.toLowerCase().includes('invalid')) {
    return '--';
  }

  return value;
};

const uniqueCoordinates = points => {
  const seen = new Set();

  return points.filter(point => {
    const key = `${point.latitude.toFixed(6)}-${point.longitude.toFixed(6)}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
};


const TrackOrder = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const mapRef = useRef(null);
  const hasAutoFittedRef = useRef(false);
  const riderMarkerRef = useRef(null);
  const hasAnimatedRiderRef = useRef(false);
  const animatedRiderCoordinateRef = useRef(
    new AnimatedRegion({
      latitude: 0,
      longitude: 0,
      latitudeDelta: 0,
      longitudeDelta: 0,
    })
  );

  const order = route.params?.order || {};

  const trackOrderId = useMemo(() => {
    const candidates = [route.params?.trackOrderId, order?.id, route.params?.orderId];

    for (const value of candidates) {
      if (typeof value === 'number' && Number.isFinite(value)) {
        return value;
      }

      if (typeof value === 'string') {
        const trimmed = value.trim();
        if (/^\d+$/.test(trimmed)) {
          return Number(trimmed);
        }
      }
    }

    return null;
  }, [order?.id, route.params?.orderId, route.params?.trackOrderId]);

  const trackIdentifierCandidates = useMemo(() => {
    const candidates = [
      trackOrderId,
      order?.order_id,
      route.params?.orderTrackId,
      route.params?.orderId,
      order?.order_number,
    ];

    const normalized = candidates
      .map(value => {
        if (value === null || value === undefined) {
          return null;
        }

        if (typeof value === 'number') {
          return String(value);
        }

        if (typeof value === 'string') {
          const trimmed = value.trim();
          return trimmed || null;
        }

        return null;
      })
      .filter(Boolean);

    return [...new Set(normalized)];
  }, [order?.order_id, order?.order_number, route.params?.orderId, route.params?.orderTrackId, trackOrderId]);

  const [trackingData, setTrackingData] = useState(null);
  const [isTrackingLoading, setIsTrackingLoading] = useState(true);
  const [trackingError, setTrackingError] = useState('');
  const [roadRoute, setRoadRoute] = useState([]);

  const isDeliveryCompleted = useMemo(() => {
    const statusCode = Number(trackingData?.order_status);
    const statusLabelText = String(trackingData?.order_status_label || '').toLowerCase();

    return (
      statusCode === 7 ||
      statusLabelText.includes('delivered') ||
      statusLabelText.includes('delivery completed') ||
      statusLabelText.includes('completed')
    );
  }, [trackingData?.order_status, trackingData?.order_status_label]);

  const userCoordinate = toMapCoordinate(trackingData?.map_coordinates?.user_location);
  const retailerCoordinate = toMapCoordinate(
    trackingData?.map_coordinates?.retailer_location
  );
  const rawDeliveryPartnerCoordinate = toMapCoordinate(
    trackingData?.delivery_partner?.current_location ||
    trackingData?.map_coordinates?.delivery_partner_location
  );

  const drivingRouteWaypoints = useMemo(() => {
    const storeToCustomerPoints = [];

    if (retailerCoordinate) storeToCustomerPoints.push(retailerCoordinate);
    if (userCoordinate) storeToCustomerPoints.push(userCoordinate);

    if (storeToCustomerPoints.length >= 2) {
      return uniqueCoordinates(storeToCustomerPoints);
    }

    const fallbackPoints = [];
    if (retailerCoordinate) fallbackPoints.push(retailerCoordinate);
    if (rawDeliveryPartnerCoordinate) fallbackPoints.push(rawDeliveryPartnerCoordinate);
    if (userCoordinate) fallbackPoints.push(userCoordinate);

    return uniqueCoordinates(fallbackPoints);
  }, [rawDeliveryPartnerCoordinate, retailerCoordinate, userCoordinate]);

  const deliveryPartnerCoordinate = isDeliveryCompleted
    ? null
    : rawDeliveryPartnerCoordinate;

  const routeWaypoints = useMemo(() => {
    const points = [];
    if (retailerCoordinate) points.push(retailerCoordinate);
    if (deliveryPartnerCoordinate) points.push(deliveryPartnerCoordinate);
    if (userCoordinate) points.push(userCoordinate);

    return uniqueCoordinates(points);
  }, [deliveryPartnerCoordinate, retailerCoordinate, userCoordinate]);

  const riderCoordinate = deliveryPartnerCoordinate;

  const initialCoordinate =
    riderCoordinate || retailerCoordinate || userCoordinate || null;

  const orderNumber =
    trackingData?.order_number ||
    order?.order_number ||
    route.params?.orderId ||
    trackOrderId ||
    '--';

  const statusLabel = trackingData?.order_status_label || 'Tracking order';
  const subtitle = useMemo(() => {
    const estimatedArrival = trackingData?.estimated_arrival;

    if (!estimatedArrival) {
      return 'Live status updates from store';
    }

    if (typeof estimatedArrival === 'string') {
      return estimatedArrival;
    }

    if (typeof estimatedArrival === 'object') {
      if (estimatedArrival.arriving_in_text) {
        return estimatedArrival.arriving_in_text;
      }

      const minutes = Number(estimatedArrival.arriving_in_minutes);
      if (Number.isFinite(minutes)) {
        return `Arriving in ${minutes} min`;
      }
    }

    return 'Live status updates from store';
  }, [trackingData?.estimated_arrival]);
  const contactName =
    trackingData?.delivery_partner?.name ||
    trackingData?.retailer?.shop_name ||
    'Store Partner';
  const contactPhone =
    trackingData?.delivery_partner?.phone || trackingData?.retailer?.phone || '';
  const contactRating = trackingData?.delivery_partner?.rating;
  const paymentModeText = trackingData?.payment_mode_label || 'Payment mode';
  const paymentMethodText = trackingData?.payment_method_label || 'Payment method';
  const payableAmount = formatCurrency(
    trackingData?.total_amount ?? order?.total_amount ?? order?.subtotal ?? 0
  );

  useEffect(() => {
    hasAutoFittedRef.current = false;
  }, [trackIdentifierCandidates]);

  useEffect(() => {
    let ignore = false;
    let isRequestInFlight = false;
    let pollTimer = null;

    const fetchTrackingDetails = async ({ showLoader = false } = {}) => {
      if (isRequestInFlight) {
        return;
      }

      isRequestInFlight = true;

      if (showLoader) {
        setIsTrackingLoading(true);
      }

      setTrackingError('');

      try {
        if (trackIdentifierCandidates.length === 0) {
          throw new Error('Order ID not found for tracking.');
        }

        const storedToken = await AsyncStorage.getItem('token');
        const token = storedToken ? storedToken.replace(/"/g, '').trim() : '';

        if (!token) {
          throw new Error('Please login again to track this order.');
        }

        let successfulData = null;
        let lastError = null;

        for (const identifier of trackIdentifierCandidates) {
          try {
            const response = await axios.get(
              `${BASE_URL}user-order/orders/${encodeURIComponent(identifier)}/track`,
              {
                params: {
                  t: Date.now(),
                },
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );

            if (response?.data?.success) {
              successfulData = response.data.data || null;
              break;
            }
          } catch (requestError) {
            lastError = requestError;

            if (requestError?.response?.status !== 404) {
              break;
            }
          }
        }

        if (!ignore && successfulData) {
          setTrackingData(successfulData);
        } else if (!ignore) {
          const statusCode = lastError?.response?.status;
          setTrackingError(
            statusCode === 404
              ? 'Tracking details not found for this order.'
              : lastError?.message || 'Unable to load tracking details right now.'
          );
        }
      } catch (error) {
        if (!ignore) {
          setTrackingError(error?.message || 'Unable to load tracking details right now.');
        }
      } finally {
        isRequestInFlight = false;

        if (!ignore) {
          setIsTrackingLoading(false);
        }
      }
    };

    fetchTrackingDetails({ showLoader: true });

    pollTimer = setInterval(() => {
      fetchTrackingDetails();
    }, TRACK_POLL_INTERVAL_MS);

    return () => {
      ignore = true;

      if (pollTimer) {
        clearInterval(pollTimer);
      }
    };
  }, [trackIdentifierCandidates]);

  useEffect(() => {
    let ignore = false;

    const fetchDrivingRoute = async () => {
      if (drivingRouteWaypoints.length < 2) {
        setRoadRoute([]);
        return;
      }

      try {
        const waypoints = drivingRouteWaypoints
          .map(point => `${point.longitude},${point.latitude}`)
          .join(';');

        const response = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${waypoints}?overview=full&geometries=geojson`
        );
        const data = await response.json();

        const coordinates = data?.routes?.[0]?.geometry?.coordinates || [];
        const mappedRoad = coordinates.map(([longitude, latitude]) => ({
          latitude,
          longitude,
        }));

        if (!ignore && mappedRoad.length > 0) {
          setRoadRoute(mappedRoad);
        } else if (!ignore) {
          setRoadRoute([]);
        }
      } catch (error) {
        if (!ignore) {
          setRoadRoute([]);
        }
      }
    };

    fetchDrivingRoute();

    return () => {
      ignore = true;
    };
  }, [drivingRouteWaypoints]);

  useEffect(() => {
    const coordinatesToFit = roadRoute.length > 0 ? roadRoute : routeWaypoints;

    if (
      mapRef.current &&
      coordinatesToFit.length > 1 &&
      !hasAutoFittedRef.current
    ) {
      mapRef.current.fitToCoordinates(coordinatesToFit, {
        edgePadding: { top: 70, right: 50, bottom: 340, left: 50 },
        animated: true,
      });
      hasAutoFittedRef.current = true;
    }
  }, [roadRoute, routeWaypoints]);

  const handleCall = () => {
    if (!contactPhone) {
      return;
    }

    Linking.openURL(`tel:${contactPhone}`).catch(() => {});
  };

  useEffect(() => {
    if (!riderCoordinate) {
      hasAnimatedRiderRef.current = false;
      return;
    }

    const nextCoordinate = {
      latitude: riderCoordinate.latitude,
      longitude: riderCoordinate.longitude,
      latitudeDelta: 0,
      longitudeDelta: 0,
    };

    if (!hasAnimatedRiderRef.current) {
      animatedRiderCoordinateRef.current.setValue(nextCoordinate);
      hasAnimatedRiderRef.current = true;
      return;
    }

    if (
      Platform.OS === 'android' &&
      riderMarkerRef.current?.animateMarkerToCoordinate
    ) {
      riderMarkerRef.current.animateMarkerToCoordinate(
        {
          latitude: nextCoordinate.latitude,
          longitude: nextCoordinate.longitude,
        },
        RIDER_MARKER_ANIMATION_MS
      );
      return;
    }

    animatedRiderCoordinateRef.current
      .timing({
        ...nextCoordinate,
        duration: RIDER_MARKER_ANIMATION_MS,
        useNativeDriver: false,
      })
      .start();
  }, [riderCoordinate?.latitude, riderCoordinate?.longitude]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f2f4f7" />

      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={[styles.map, { top: insets.top, bottom: insets.bottom }]}
        initialRegion={
          initialCoordinate
            ? {
                latitude: initialCoordinate.latitude,
                longitude: initialCoordinate.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }
            : undefined
        }
        showsMyLocationButton={false}
        showsCompass={false}
      >
        {(roadRoute.length > 0 || routeWaypoints.length > 1) && (
          <Polyline
            coordinates={roadRoute.length > 0 ? roadRoute : routeWaypoints}
            strokeColor="#1f7ba9"
            strokeWidth={4}
          />
        )}

        {retailerCoordinate && (
          <Marker coordinate={retailerCoordinate}>
            <View style={styles.smallPin}>
              <Image
                source={require('../assets/store.png')}
                style={styles.smallPinIcon}
              />
            </View>
          </Marker>
        )}

        {riderCoordinate && (
          <Marker.Animated
            ref={riderMarkerRef}
            coordinate={animatedRiderCoordinateRef.current}
            anchor={{ x: 0.5, y: 1 }}
          >
            <Image
              source={require('../assets/develerypartner.png')}
              style={styles.riderMarkerImage}
              resizeMode="contain"
            />
          </Marker.Animated>
        )}

        {userCoordinate && (
          <Marker coordinate={userCoordinate}>
            <View style={styles.homePin}>
              <Image
                source={require('../assets/location.png')}
                style={styles.homePinIcon}
              />
            </View>
          </Marker>
        )}
      </MapView>

      <View style={styles.headerRow}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          activeOpacity={0.8}
        >
          <Image source={require('../assets/back.png')} style={styles.backIcon} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Track Order</Text>
      </View>

      <View
        style={[
          styles.sheet,
          {
            bottom: insets.bottom,
            paddingBottom: insets.bottom + 20,
          },
        ]}
      >
        {isTrackingLoading ? (
          <View style={styles.loadingState}>
            <ActivityIndicator size="small" color="#1f7ba9" />
            <Text style={styles.loadingText}>Fetching latest tracking details...</Text>
          </View>
        ) : (
          <>
            <Text style={styles.mainTitle}>{statusLabel}</Text>
            <Text style={styles.subTitle}>{subtitle}</Text>

            {!!trackingError && <Text style={styles.errorText}>{trackingError}</Text>}

            <View style={styles.infoRow}>
              <View style={styles.riderInfo}>
                <Image
                  source={require('../assets/user.png')}
                  style={styles.riderAvatar}
                />
                <View style={styles.riderTextWrap}>
                  <Text style={styles.riderName} numberOfLines={1}>{contactName}</Text>
                  <Text style={styles.ratingText}>
                    {contactRating ? `${contactRating} ★` : paymentModeText}
                  </Text>
                </View>
              </View>

              <View style={styles.paymentBlock}>
                <Text style={styles.payLabel}>Pay {payableAmount}</Text>
                <Text style={styles.payType} numberOfLines={1}>
                  {paymentMethodText}
                </Text>
              </View>

              {!isDeliveryCompleted && (
                <TouchableOpacity
                  style={[styles.callBtn, !contactPhone && styles.callBtnDisabled]}
                  activeOpacity={0.85}
                  onPress={handleCall}
                  disabled={!contactPhone}
                >
                  <Image source={require('../assets/call.png')} style={styles.callIcon} />
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.bottomRow}>
              <View>
                <Text style={styles.metaText}>
                  {safeDateText(trackingData?.order_date)} {safeDateText(trackingData?.order_time)}
                </Text>
                <Text style={styles.metaText}>Order ID: {orderNumber}</Text>
              </View>
            </View>

            <View style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>Subtotal</Text>
                <Text style={styles.summaryValue}>{formatCurrency(trackingData?.subtotal)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>Delivery Fee</Text>
                <Text style={styles.summaryValue}>{formatCurrency(trackingData?.delivery_fee)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>Cash Handling</Text>
                <Text style={styles.summaryValue}>{formatCurrency(trackingData?.cash_handling_fee)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>Discount</Text>
                <Text style={styles.summaryDiscount}>
                  - {formatCurrency(trackingData?.discount_amount)}
                </Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryRow}>
                <Text style={styles.summaryTotalKey}>Total Amount</Text>
                <Text style={styles.summaryTotalValue}>{payableAmount}</Text>
              </View>
              <Text style={styles.storeText}>
                Store: {trackingData?.retailer?.shop_name || order?.retailer?.shop_name || '--'}
              </Text>
            </View>
          </>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f4f7',
  },
  map: {
    ...StyleSheet.absoluteFill,
  },
  headerRow: {
    marginTop: 10,
    marginHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 20,
  },
  backButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    elevation: 2,
  },
  backIcon: {
    width: 15,
    height: 15,
    tintColor: '#2a2e37',
  },
  headerTitle: {
    marginLeft: 8,
    fontSize: 17,
    fontWeight: '700',
    color: '#2a2e37',
  },
  smallPin: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#1f7ba9',
    borderWidth: 1,
    borderColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  smallPinIcon: {
    width: 13,
    height: 13,
    tintColor: '#ffffff',
  },
  riderMarkerImage: {
    width: 56,
    height: 60,
  },
  homePin: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#8ec7de',
  },
  homePinIcon: {
    width: 15,
    height: 15,
    tintColor: '#2c8fc3',
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 12,
    maxHeight: '58%',
  },
  mainTitle: {
    textAlign: 'center',
    color: '#116b97',
    fontSize: 24,
    fontWeight: '800',
  },
  subTitle: {
    textAlign: 'center',
    marginTop: 4,
    color: '#8a929f',
    fontSize: 13,
    fontWeight: '500',
  },
  endIcon: {
    width: 12,
    height: 12,
    tintColor: '#ffffff',
  },
  loadingState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
  },
  loadingText: {
    marginTop: 8,
    color: '#506274',
    fontSize: 12,
    fontWeight: '600',
  },
  errorText: {
    marginTop: 8,
    textAlign: 'center',
    color: '#d03e3e',
    fontSize: 12,
    fontWeight: '600',
  },
  infoRow: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  riderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  riderTextWrap: {
    flex: 1,
  },
  riderAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    marginRight: 8,
    backgroundColor: '#e6eef6',
  },
  riderName: {
    color: '#1e2430',
    fontWeight: '700',
    fontSize: 14,
  },
  ratingText: {
    color: '#e39a1e',
    fontWeight: '600',
    fontSize: 12,
    marginTop: 2,
  },
  paymentBlock: {
    marginHorizontal: 8,
    maxWidth: '42%',
  },
  payLabel: {
    color: '#1e2430',
    fontSize: 13,
    fontWeight: '700',
  },
  payType: {
    color: '#1fa65f',
    fontSize: 11,
    marginTop: 2,
    fontWeight: '600',
  },
  callBtnDisabled: {
    backgroundColor: '#a8b7c3',
  },
  callBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#36b55f',
  },
  callIcon: {
    width: 16,
    height: 16,
    tintColor: '#ffffff',
  },
  bottomRow: {
    marginTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#edf0f4',
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaText: {
    color: '#818a97',
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 2,
  },
  summaryCard: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#e4ecf3',
    borderRadius: 12,
    padding: 10,
    backgroundColor: '#fbfdff',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 7,
  },
  summaryKey: {
    color: '#607387',
    fontSize: 12,
    fontWeight: '500',
  },
  summaryValue: {
    color: '#1e2a38',
    fontSize: 12,
    fontWeight: '600',
  },
  summaryDiscount: {
    color: '#cf4f4f',
    fontSize: 12,
    fontWeight: '700',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#e4ecf3',
    marginBottom: 8,
  },
  summaryTotalKey: {
    color: '#223345',
    fontSize: 13,
    fontWeight: '700',
  },
  summaryTotalValue: {
    color: '#116b97',
    fontSize: 13,
    fontWeight: '800',
  },
  storeText: {
    marginTop: 4,
    color: '#607387',
    fontSize: 11,
    fontWeight: '600',
  },
});

export default TrackOrder;