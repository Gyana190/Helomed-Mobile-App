import React, { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import store from './src/redux/authStore';
import Appnavigator from './src/navigation/AppNavigator';
import { initializeFirebaseNotifications } from './src/utils/firebaseNotifications';
import AppToast from './src/components/AppTost';

const App = () => {
  const [toast, setToast] = useState({
    visible: false,
    type: 'success',
    title: '',
    message: '',
  });

  useEffect(() => {
    let unsubscribe = () => {};

    const setupNotifications = async () => {
      unsubscribe = await initializeFirebaseNotifications({
        onForegroundMessage: (remoteMessage, messageContent) => {
          console.log('Foreground notification:', remoteMessage);

          const title =
            messageContent?.title ||
            remoteMessage?.notification?.title ||
            remoteMessage?.data?.title ||
            'Notification';

          const body =
            messageContent?.body ||
            remoteMessage?.notification?.body ||
            remoteMessage?.data?.body ||
            'You received a new notification.';

          setToast({
            visible: true, 
            type: 'success',
            title,
            message: body,
          });
        },
        onNotificationOpened: remoteMessage => {
          console.log('Notification opened:', remoteMessage);
        },
        onToken: token => {
          console.log('FCM TOKEN:', token);
        },
      });
    };

    setupNotifications();

    return () => {
      unsubscribe();
    };
  }, []);

  return (
    <Provider store={store}>
      <>
        <Appnavigator />
        <AppToast
          visible={toast.visible}
          type={toast.type}
          title={toast.title}
          message={toast.message}
          onHide={() =>
            setToast(prev => ({
              ...prev,
              visible: false,
            }))
          }
        />
      </>
    </Provider>
  );
};

export default App;
