import socket from "../socket/socket";
import useStore from "../store/store";
import useNotificationStore from "../store/useNotificationStore"; // 1. UVOZIŠ STORE

const onConnect = () => console.log("Soket USPEŠNO POVEZAN! ID:", socket.id);
const onConnectError = (err) => console.log("Soket GREŠKA PRI KONEKCIJI:", err.message);
const onDisconnect = (reason) => console.log("Soket DISKONEKTOVAN, razlog:", reason);

const onNewNotification = (rawNotif) => {
  console.log("Stigla live notifikacija na socket:", rawNotif);
  
  useNotificationStore.getState().addRawNotification(rawNotif, " Nova aktivnost");
};

export function connectSocket() {
  const token = useStore.getState().accessToken;

  if (!token) {
    return;
  }

  socket.auth = { token: token.split(" ")[1] };

  socket.off("connect", onConnect);
  socket.off("connect_error", onConnectError);
  socket.off("disconnect", onDisconnect);
  
  socket.off("new_notification", onNewNotification); 

  socket.on("connect", onConnect);
  socket.on("connect_error", onConnectError);
  socket.on("disconnect", onDisconnect);
  
  socket.on("new_notification", onNewNotification); 

  if (!socket.connected) {
    socket.connect();
  }
}

export function disconnectSocket() {
  if (socket.connected) {
    socket.disconnect();
  }
  
  socket.off("connect", onConnect);
  socket.off("connect_error", onConnectError);
  socket.off("disconnect", onDisconnect);
  socket.off("new_notification", onNewNotification); 
  socket.auth = {};
}