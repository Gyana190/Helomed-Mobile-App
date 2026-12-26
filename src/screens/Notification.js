import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import BASE_URL from '../constant/Url';

const LIMIT = 20;
const COUNT_LIMIT = 100;

const callWithFallback = async (requests = []) => {
  let lastError = null;

  for (const requestConfig of requests) {
    try {
      const response = await axios(requestConfig);
      if (response?.status >= 200 && response?.status < 300) {
        return response;
      }
    } catch (error) {
      lastError = error;
    }
  }

  if (lastError) {
    throw lastError;
  }

  throw new Error('No request config provided.');
};

const markNotificationReadOnServer = async ({ token, notificationId }) => {
  const headers = {
    Authorization: `Bearer ${token}`,
  };

  await callWithFallback([
    {
      method: 'patch',
      url: `${BASE_URL}notification/${notificationId}/read`,
      headers,
    },
    {
      method: 'put',
      url: `${BASE_URL}notification/${notificationId}/read`,
      headers,
    },
    {
      method: 'post',
      url: `${BASE_URL}notification/${notificationId}/read`,
      headers,
    },
    {
      method: 'patch',
      url: `${BASE_URL}notification/read/${notificationId}`,
      headers,
    },
    {
      method: 'put',
      url: `${BASE_URL}notification/read/${notificationId}`,
      headers,
    },
    {
      method: 'patch',
      url: `${BASE_URL}notification/mark-read/${notificationId}`,
      headers,
    },
    {
      method: 'put',
      url: `${BASE_URL}notification/mark-read/${notificationId}`,
      headers,
    },
  ]);
};

const markAllNotificationsReadOnServer = async token => {
  const headers = {
    Authorization: `Bearer ${token}`,
  };

  await callWithFallback([
    {
      method: 'patch',
      url: `${BASE_URL}notification/read-all`,
      headers,
    },
    {
      method: 'put',
      url: `${BASE_URL}notification/read-all`,
      headers,
    },
    {
      method: 'post',
      url: `${BASE_URL}notification/read-all`,
      headers,
    },
    {
      method: 'patch',
      url: `${BASE_URL}notification/mark-all-read`,
      headers,
    },
    {
      method: 'put',
      url: `${BASE_URL}notification/mark-all-read`,
      headers,
    },
    {
      method: 'post',
      url: `${BASE_URL}notification/mark-all-read`,
      headers,
    },
  ]);
};

const fetchAllUnreadNotificationIds = async token => {
  const unreadIds = [];
  let currentPage = 1;
  let totalPages = 1;

  while (currentPage <= totalPages) {
    const response = await axios.get(`${BASE_URL}notification/`, {
      params: {
        page: currentPage,
        limit: COUNT_LIMIT,
        t: Date.now(),
      },
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const apiData = response?.data?.data || {};
    const apiNotifications = apiData?.notifications || [];

    apiNotifications.forEach(item => {
      if (!item?.is_read && item?.id !== undefined && item?.id !== null) {
        unreadIds.push(item.id);
      }
    });

    totalPages = Number(apiData?.totalPages) || 1;
    currentPage += 1;
  }

  return unreadIds;
};

const markUnreadNotificationsIndividually = async token => {
  const unreadIds = await fetchAllUnreadNotificationIds(token);

  if (unreadIds.length === 0) {
    return true;
  }

  const results = await Promise.allSettled(
    unreadIds.map(notificationId =>
      markNotificationReadOnServer({
        token,
        notificationId,
      })
    )
  );

  const successCount = results.filter(result => result.status === 'fulfilled').length;
  return successCount > 0;
};

const getRelativeTime = isoString => {
  if (!isoString) {
    return '-';
  }

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.floor(diffMs / (1000 * 60));

  if (diffMinutes < 1) {
    return 'Just now';
  }

  if (diffMinutes < 60) {
    return `${diffMinutes} min ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} hr ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) {
    return 'Yesterday';
  }

  if (diffDays < 7) {
    return `${diffDays} days ago`;
  }

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getNotificationVisual = type => {
  switch (type) {
    case 'ORDER_DELIVERED':
      return {
        imageSource: require('../assets/notification3.png'),
        bgColor: '#ebf5fb',
      };
    case 'OUT_FOR_DELIVERY':
    case 'ORDER_ASSIGNED_TO_DELIVERY':
      return {
        imageSource: require('../assets/notification1.png'),
        bgColor: '#e8f8ef',
      };
    case 'ORDER_PLACED':
      return {
        imageSource: require('../assets/notification1.png'),
        bgColor: '#e8f8ef',
      };
    case 'ORDER_STATUS_UPDATE':
    default:
      return {
        imageSource: require('../assets/notification1.png'),
        bgColor: '#fdedec',
      };
  }
};

const NotificationItem = ({
  title,
  message,
  time,
  imageSource,
  bgColor,
  isRead,
  onPress,
}) => (
  <TouchableOpacity style={styles.notificationCard} activeOpacity={0.85} onPress={onPress}>
    <View style={[styles.iconContainer, { backgroundColor: bgColor }]}>
      <Image
        source={imageSource}
        style={styles.iconImage}
        resizeMode="contain"
      />
    </View>

    <View style={styles.contentContainer}>
      <View style={styles.headerRow}>
        <Text style={[styles.notificationTitle, !isRead && styles.unreadTitle]}>
          {title}
        </Text>
        <Text style={styles.timeText}>{time}</Text>
      </View>
      <Text style={styles.messageText}>{message}</Text>
    </View>
  </TouchableOpacity>
);

const Notification = () => {
  const navigation = useNavigation();
  const [notifications, setNotifications] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isReadAllLoading, setIsReadAllLoading] = useState(false);

  const unreadCount = notifications.filter(item => !item.isRead).length;

  const fetchNotifications = useCallback(async ({ targetPage = 1, refresh = false } = {}) => {
    try {
      if (refresh) {
        setIsRefreshing(true);
      } else if (targetPage === 1) {
        setIsInitialLoading(true);
      } else {
        setIsLoadingMore(true);
      }

      setErrorMessage('');

      const storedToken = await AsyncStorage.getItem('token');
      const token = storedToken ? storedToken.replace(/"/g, '').trim() : '';

      if (!token) {
        throw new Error('Please login again to view notifications.');
      }

      const response = await axios.get(`${BASE_URL}notification/`, {
        params: {
          page: targetPage,
          limit: LIMIT,
          t: Date.now(),
        },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const apiData = response?.data?.data || {};
      const apiNotifications = apiData?.notifications || [];

      const mappedNotifications = apiNotifications.map(item => ({
        id: item?.id,
        title: item?.title || 'Notification',
        body: item?.body || '',
        type: item?.type,
        isRead: !!item?.is_read,
        createdAt: item?.createdAt,
      }));

      setNotifications(prev =>
        targetPage === 1 ? mappedNotifications : [...prev, ...mappedNotifications]
      );
      setPage(apiData?.page || targetPage);
      setTotalPages(apiData?.totalPages || 1);
    } catch (error) {
      const apiMessage = error?.response?.data?.message;
      setErrorMessage(apiMessage || error?.message || 'Failed to load notifications.');
      if (targetPage === 1) {
        setNotifications([]);
      }
    } finally {
      setIsInitialLoading(false);
      setIsRefreshing(false);
      setIsLoadingMore(false);
    }
  }, []);

  const markAllOnOpen = useCallback(async () => {
    const storedToken = await AsyncStorage.getItem('token');
    const token = storedToken ? storedToken.replace(/"/g, '').trim() : '';

    if (!token) {
      return;
    }

    try {
      await markAllNotificationsReadOnServer(token);
    } catch (error) {
      await markUnreadNotificationsIndividually(token);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const syncReadState = async () => {
        setNotifications(prev => prev.map(item => ({ ...item, isRead: true })));

        await markAllOnOpen();

        if (isActive) {
          await fetchNotifications({ targetPage: 1 });
        }
      };

      syncReadState();

      return () => {
        isActive = false;
      };
    }, [fetchNotifications, markAllOnOpen])
  );

  const handleLoadMore = () => {
    if (isLoadingMore || isInitialLoading || isRefreshing || page >= totalPages) {
      return;
    }
    fetchNotifications({ targetPage: page + 1 });
  };

  const handleReadAll = async () => {
    if (unreadCount <= 0 || isReadAllLoading) {
      return;
    }

    setIsReadAllLoading(true);

    const previousNotifications = notifications;
    setNotifications(prev => prev.map(item => ({ ...item, isRead: true })));

    try {
      const storedToken = await AsyncStorage.getItem('token');
      const token = storedToken ? storedToken.replace(/"/g, '').trim() : '';

      if (!token) {
        throw new Error('Please login again to update notifications.');
      }

      try {
        await markAllNotificationsReadOnServer(token);
      } catch (error) {
        const wasAnyMarked = await markUnreadNotificationsIndividually(token);

        if (!wasAnyMarked) {
          throw error;
        }
      }

      fetchNotifications({ targetPage: 1 });
    } catch (error) {
      setNotifications(previousNotifications);
    } finally {
      setIsReadAllLoading(false);
    }
  };

  const handleNotificationPress = async notificationItem => {
    if (notificationItem?.isRead) {
      return;
    }

    const previousNotifications = notifications;

    setNotifications(prev =>
      prev.map(item =>
        item.id === notificationItem.id
          ? {
              ...item,
              isRead: true,
            }
          : item
      )
    );

    try {
      const storedToken = await AsyncStorage.getItem('token');
      const token = storedToken ? storedToken.replace(/"/g, '').trim() : '';

      if (!token) {
        throw new Error('Please login again to update notifications.');
      }

      await markNotificationReadOnServer({
        token,
        notificationId: notificationItem.id,
      });
    } catch (error) {
      setNotifications(previousNotifications);
    }
  };

  const renderNotification = ({ item }) => {
    const visual = getNotificationVisual(item.type);

    return (
      <NotificationItem
        title={item.title}
        message={item.body}
        time={getRelativeTime(item.createdAt)}
        imageSource={visual.imageSource}
        bgColor={visual.bgColor}
        isRead={item.isRead}
        onPress={() => handleNotificationPress(item)}
      />
    );
  };

  const renderFooter = () => {
    if (!isLoadingMore) {
      return null;
    }

    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#2e749a" />
      </View>
    );
  };

  const renderListEmpty = () => {
    if (isInitialLoading) {
      return (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color="#2e749a" />
          <Text style={styles.stateText}>Loading notifications...</Text>
        </View>
      );
    }

    return (
      <View style={styles.centerState}>
        <Text style={styles.stateText}>
          {errorMessage || 'No notifications found.'}
        </Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => fetchNotifications({ targetPage: 1 })}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.screenHeader}>
        <View style={styles.headerLeftRow}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Image
              source={require('../assets/back.png')}
              style={styles.backButton}
            />
          </TouchableOpacity>
          <Text style={styles.screenTitle}>Notifications</Text>
        </View>
      </View>

      <FlatList
        data={notifications}
        keyExtractor={item => String(item.id)}
        renderItem={renderNotification}
        contentContainerStyle={styles.listPadding}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderListEmpty}
        refreshing={isRefreshing}
        onRefresh={() => fetchNotifications({ targetPage: 1, refresh: true })}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.3}
        ListFooterComponent={renderFooter}
      />
    </SafeAreaView>
  );
};

export default Notification;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  screenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerLeftRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
  readAllButton: {
    minWidth: 64,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  readAllButtonText: {
    fontSize: 13,
    color: '#2e749a',
    fontWeight: '700',
  },
  readAllButtonTextDisabled: {
    color: '#9aa7b6',
  },
  listPadding: {
    padding: 16,
    flexGrow: 1,
  },
  notificationCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e1effa', // Light blue border from image
    alignItems: 'center',
    elevation: 3,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconImage: {
    width: 50,
    height: 50,
  },
  contentContainer: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
    flex: 1,
    paddingRight: 10,
  },
  unreadTitle: {
    color: '#0d2b45',
  },
  timeText: {
    fontSize: 12,
    color: '#8e8e8e',
    maxWidth: 90,
    textAlign: 'right',
  },
  messageText: {
    fontSize: 13,
    color: '#4a4a4a',
    lineHeight: 18,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  stateText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 14,
    backgroundColor: '#2e749a',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  footerLoader: {
    paddingVertical: 16,
  },
});
