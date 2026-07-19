import { io } from "socket.io-client";

const socket = io("https://groove-wired-ensnare.ngrok-free.dev", {
  withCredentials: true,
  autoConnect: false,
  extraHeaders: {
    "ngrok-skip-browser-warning": "true",
  },
  transports: ["websocket", "polling"], 
});

export default socket;