import { io } from "socket.io-client";

const socket = io("https://192.168.1.30:3000", {
  withCredentials: true,
  autoConnect: false,
});

export default socket;