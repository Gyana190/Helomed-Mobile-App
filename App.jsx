import React from 'react';
import { Provider } from 'react-redux';
import store from './src/redux/authStore';
import Appnavigator from './src/navigation/AppNavigator';

const App = () => {
  return (
    <Provider store={store}>
      <Appnavigator />
    </Provider>
  );
};

export default App;
