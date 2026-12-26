import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import BASE_URL from '../constant/Url';

const STATUS_LABELS = {
  1: 'Pending',
  2: 'Paid',
  3: 'Refunded',
  4: 'Failed',
};

const getPaymentModeLabel = (paymentMode, paymentMethod) => {
  if (paymentMethod === 1) {
    return 'Paid online';
  }

  if (paymentMethod === 2) {
    return 'COD';
  }

  if (paymentMode === 1) {
    return 'COD';
  }

  if (paymentMode === 2) {
    return 'Paid online';
  }

  return 'Payment';
};

const formatOrderNumber = orderNumber => {
  if (!orderNumber) {
    return '#-';
  }

  const clean = String(orderNumber).replace(/^#/, '');

  if (clean.startsWith('ORD') && clean.length > 10) {
    return `#${clean.slice(-6)}`;
  }

  return `#${clean}`;
};

const formatAmount = amount => {
  const numericAmount = Number(amount);

  if (Number.isNaN(numericAmount)) {
    return 'Rs 0';
  }

  const isWholeNumber = Number.isInteger(numericAmount);

  return `Rs ${numericAmount.toLocaleString('en-IN', {
    minimumFractionDigits: isWholeNumber ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
};

const formatCreatedAt = createdAt => {
  if (!createdAt) {
    return '-';
  }

  const value = new Date(createdAt);
  if (Number.isNaN(value.getTime())) {
    return '-';
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const dateOnly = new Date(value.getFullYear(), value.getMonth(), value.getDate());

  if (dateOnly.getTime() === today.getTime()) {
    return `Today, ${value.toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
    })}`;
  }

  if (dateOnly.getTime() === yesterday.getTime()) {
    return 'Yesterday';
  }

  return value.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
};

const TransactionHistory = () => {
  const navigation = useNavigation();
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchTransactions = useCallback(async ({ isRefresh = false } = {}) => {
    if (isRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
      setErrorMessage('');

      const storedToken = await AsyncStorage.getItem('token');
      const token = storedToken ? storedToken.replace(/"/g, '').trim() : '';

      if (!token) {
        throw new Error('Please login again to view transaction history.');
      }

      const response = await axios.get(`${BASE_URL}user/transactions`, {
        params: {
          page: 1,
          limit: 20,
        },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const apiTransactions = response?.data?.data?.transactions || [];
      setTransactions(apiTransactions);
    } catch (error) {
      const apiMessage = error?.response?.data?.message;
      setErrorMessage(apiMessage || error?.message || 'Failed to load transactions.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const renderTransactionItem = ({ item }) => {
    const paymentStatus = Number(item?.payment_status);
    const arrowSymbol = paymentStatus === 3 ? '↙' : '↗';
    const modeLabel = getPaymentModeLabel(item?.payment_mode, item?.payment_method);
    const statusLabel = STATUS_LABELS[paymentStatus] || 'Paid';
    const modeColorStyle =
      modeLabel === 'Paid online'
        ? styles.modePaidOnline
        : modeLabel === 'COD'
          ? styles.modeCod
          : null;

    return (
      <View style={styles.rowWrap}>
        <View style={styles.arrowBadge}>
          <Text style={styles.arrowText}>{arrowSymbol}</Text>
        </View>

        <View style={styles.centerContent}>
          <View style={styles.titleRow}>
            <Text style={styles.orderText} numberOfLines={1}>
              {formatOrderNumber(item?.order_number)}
            </Text>
            <Text style={[styles.modeText, modeColorStyle]} numberOfLines={1}>
              {modeLabel}
            </Text>
          </View>
          <Text style={styles.timeText}>{formatCreatedAt(item?.created_at)}</Text>
        </View>

        <View style={styles.rightContent}>
          <Text style={styles.amountText}>{formatAmount(item?.total_amount)}</Text>
          <Text style={styles.statusText}>{statusLabel}</Text>
        </View>
      </View>
    );
  };

  const renderEmptyState = () => {
    if (isLoading) {
      return (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color="#0EA44A" />
          <Text style={styles.stateText}>Loading transactions...</Text>
        </View>
      );
    }

    return (
      <View style={styles.centerState}>
        <Text style={styles.stateText}>
          {errorMessage || 'No transactions found.'}
        </Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => fetchTransactions()}
          accessibilityRole="button"
          accessibilityLabel="Retry loading transactions"
        >
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F6F8" />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backTap}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Image source={require('../assets/back.png')} style={styles.backIcon} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>TransactionHistory</Text>
      </View>

      <FlatList
        data={transactions}
        keyExtractor={item => String(item.id)}
        renderItem={renderTransactionItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onRefresh={() => fetchTransactions({ isRefresh: true })}
        refreshing={isRefreshing}
        ListEmptyComponent={renderEmptyState}
      />
    </SafeAreaView>
  );
};

export default TransactionHistory;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F5F6F8',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E9EDF2',
    backgroundColor: '#F5F6F8',
  },
  backTap: {
    paddingRight: 12,
    paddingVertical: 4,
  },
  backIcon: {
    width: 20,
    height: 20,
    tintColor: '#18212F',
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#18212F',
  },
  listContent: {
    paddingTop: 10,
    paddingHorizontal: 12,
    paddingBottom: 22,
    flexGrow: 1,
  },
  rowWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 12,
    marginBottom: 10,
  },
  arrowBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#DDF6E8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  arrowText: {
    color: '#0C9C4D',
    fontSize: 18,
    fontWeight: '700',
    marginTop: -2,
  },
  centerContent: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderText: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '700',
    marginRight: 8,
  },
  modeText: {
    color: '#1F2937',
    fontSize: 13,
    fontWeight: '500',
  },
  modePaidOnline: {
    color: '#0EA44A',
  },
  modeCod: {
    color: '#1E5DE8',
  },
  timeText: {
    marginTop: 3,
    color: '#8A93A2',
    fontSize: 11,
    fontWeight: '500',
  },
  rightContent: {
    alignItems: 'flex-end',
    marginLeft: 10,
  },
  amountText: {
    color: '#0EA44A',
    fontSize: 15,
    fontWeight: '700',
  },
  statusText: {
    marginTop: 3,
    color: '#8A93A2',
    fontSize: 11,
    fontWeight: '500',
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  stateText: {
    marginTop: 10,
    color: '#5B6472',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: '#0EA44A',
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});