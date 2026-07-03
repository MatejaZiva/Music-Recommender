import socket from "../socket/socket";
import useStore from "../store/store";

export function connectSocket() {
  const token = useStore.getState().accessToken;

  if (!token) {
    console.log("🔴 Soket: Nema tokena, prekidam konekciju!");
    return;
  }

  socket.auth = { token: token.split(" ")[1] };

  if (!socket.connected) {
    console.log("🟡 Soket: Pokušavam da se povežem...");
    socket.connect();
  }

  // EVENTI ZA PRACENJE STATUSA
  socket.on("connect", () => console.log("🟢 Soket USPEŠNO POVEZAN! ID:", socket.id));
  socket.on("connect_error", (err) => console.log("🔴 Soket GREŠKA PRI KONEKCIJI:", err.message));
  socket.on("disconnect", (reason) => console.log("⚪ Soket DISKONEKTOVAN, razlog:", reason));
}

export function disconnectSocket() {
  console.log("⚪ Soket: Namerno gašenje soketa.");
  socket.disconnect();
}