import { io } from 'socket.io-client';

const socket = io('https://1gd5l43g-8009.inc1.devtunnels.ms/', {
  transports: ['websocket'],
  autoConnect: false,
});

export default socket;