import { LOGIN_SUCCESS, LOGOUT } from '../actions/authActions';

const initialState = {
  isLoggedIn: false,
  token: null,
  name: '',
  storeName: '',
};

const authReducer = (state = initialState, action) => {
  switch (action.type) {
    case LOGIN_SUCCESS:
      return {
        isLoggedIn: true,
        token: action.payload?.token || null,
        name: action.payload?.name || '',
        storeName: action.payload?.storeName || '',
      };

    case LOGOUT:
      return initialState;

    default:
      return state;
  }
};

export default authReducer;
