import socket from "../socket/socket";
import useStore from "../store/store";

export function connectSocket() {
  const token = useStore.getState().accessToken;

  if (!token) {
    return;
  }

  socket.auth = { token: token.split(" ")[1] };

  if (!socket.connected) {
    socket.connect();
  }

  socket.on("connect", () => ("Soket USPEŠNO POVEZAN! ID:", socket.id));
  socket.on("connect_error", (err) => ("Soket GREŠKA PRI KONEKCIJI:", err.message));
  socket.on("disconnect", (reason) => ("Soket DISKONEKTOVAN, razlog:", reason));
}

export function disconnectSocket() {
  ("Soket: Namerno gašenje soketa.");
  socket.disconnect();
}