import socket from "../socket/socket";
import useStore from "../store/store";

export function connectSocket() {
  const token = useStore.getState().accessToken;

  if (!token) return;

  socket.auth = { token: token.split(" ") [1]};

  if (!socket.connected) {
    socket.connect();
  }
}

export function disconnectSocket() {
  socket.disconnect();
}