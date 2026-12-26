import { io } from 'socket.io-client';

const socket = io('https://server.helomed.app/', {
  transports: ['websocket'],
  autoConnect: false,
});

export default socket;