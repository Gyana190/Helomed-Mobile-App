import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const TOTAL_STARS = 5;

const OrderRatingModal = ({ visible, order, onClose, onSubmit }) => {
  const [deliveryPartnerRating, setDeliveryPartnerRating] = useState(0);
  const [retailerRating, setRetailerRating] = useState(0);
  const [deliveryComment, setDeliveryComment] = useState('');
  const [retailerComment, setRetailerComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (visible) {
      setDeliveryPartnerRating(0);
      setRetailerRating(0);
      setDeliveryComment('');
      setRetailerComment('');
      setSubmitting(false);
    }
  }, [visible]);

  const deliveryPartnerName =
    order?.fullOrder?.delivery_partner?.name || 'Delivery partner';
  const retailerName = order?.fullOrder?.retailer?.shop_name || order?.name || 'Retailer';

  const isSubmitDisabled =
    deliveryPartnerRating < 1 || retailerRating < 1 || submitting;

  const handleSubmit = async () => {
    if (isSubmitDisabled) {
      return;
    }

    try {
      setSubmitting(true);

      if (onSubmit) {
        await onSubmit({
          deliveryPartnerRating,
          retailerRating,
          deliveryComment,
          retailerComment,
          order,
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = (value, onChange) => {
    return (
      <View style={styles.starsRow}>
        {Array.from({ length: TOTAL_STARS }).map((_, index) => {
          const starValue = index + 1;
          const isFilled = starValue <= value;

          return (
            <TouchableOpacity
              key={starValue}
              activeOpacity={0.8}
              onPress={() => onChange(starValue)}
            >
              <Image
                source={
                  isFilled
                    ? require('../assets/starfilled.png')
                    : require('../assets/staroutline.png')
                }
                style={styles.starIcon}
              />
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <View style={styles.modalCard}>
          <Text style={styles.modalTitle}>Rate your order experience</Text>
          <Text style={styles.orderIdText}>Order #{order?.orderId || order?.id || '-'}</Text>

          <Text style={styles.sectionLabel}>{deliveryPartnerName}</Text>
          {renderStars(deliveryPartnerRating, setDeliveryPartnerRating)}

          <TextInput
            style={styles.commentInput}
            placeholder="Add description for delivery partner (optional)"
            placeholderTextColor="#94A3B8"
            multiline
            value={deliveryComment}
            onChangeText={setDeliveryComment}
          />

          <Text style={[styles.sectionLabel, styles.retailerLabel]}>{retailerName}</Text>
          {renderStars(retailerRating, setRetailerRating)}

          <TextInput
            style={styles.commentInput}
            placeholder="Add description for retailer (optional)"
            placeholderTextColor="#94A3B8"
            multiline
            value={retailerComment}
            onChangeText={setRetailerComment}
          />

          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.cancelButton}
              activeOpacity={0.85}
              onPress={onClose}
              disabled={submitting}
            >
              <Text style={styles.cancelButtonText}>Later</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.submitButton,
                isSubmitDisabled && styles.submitButtonDisabled,
              ]}
              activeOpacity={0.85}
              onPress={handleSubmit}
              disabled={isSubmitDisabled}
            >
              {submitting ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.submitButtonText}>Submit</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default OrderRatingModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  orderIdText: {
    marginTop: 4,
    fontSize: 12,
    color: '#64748B',
    marginBottom: 14,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B',
  },
  retailerLabel: {
    marginTop: 12,
  },
  starsRow: {
    marginTop: 8,
    flexDirection: 'row',
    gap: 8,
  },
  starIcon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  commentInput: {
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    minHeight: 76,
    paddingHorizontal: 12,
    paddingVertical: 10,
    textAlignVertical: 'top',
    color: '#0F172A',
    fontSize: 13,
  },
  actionsRow: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  cancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  cancelButtonText: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '600',
  },
  submitButton: {
    minWidth: 96,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#2E749A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#9FB1BD',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
