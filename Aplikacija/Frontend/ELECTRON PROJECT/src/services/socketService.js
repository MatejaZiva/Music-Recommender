import socket from "../socket/socket";
import useFriendStore from "../store/usefriendStore";

//***FRIENDS***
function handleNewFriendRequest(data) {
  const user = data?.user;
  if (!user) return;
  useFriendStore.getState().onNewFriendRequest(user);
}

function handleFriendRequestAccepted(data) {
  console.log("friend-request-accepted:", data);
  const user = data?.user;
  if (!user) return;
  useFriendStore.getState().onFriendAccepted(user);
}

function handleUnfriend(data) {
  console.log("unfriend:", data);
  const user = data?.user;
  if (!user) return;
  useFriendStore.getState().onUnfriend(user);
}

function handleFriendRequestDeclined(data) {
  console.log("friend-request-declined:", data);
  const user = data?.user;
  if (!user) return;
  useFriendStore.getState().onRequestDeclined(user);
}

function handleFriendRequestRemoved(data) {
  console.log("friend-request-removed:", data);
  const user = data?.user;
  if (!user) return;
  useFriendStore.getState().removeFriendRequest(user.id);
}

export function registerSocketListeners() {
  // Prvo obrišemo stare da izbegnemo dupliranje ako se funkcija pozove više puta
  unregisterSocketListeners();

  //***FRIENDS***
  socket.on("new-friend-request", handleNewFriendRequest);
  socket.on("friend-request-accepted", handleFriendRequestAccepted);
  socket.on("unfriend", handleUnfriend);
  socket.on("friend-request-declined", handleFriendRequestDeclined);
  socket.on("friend-request-removed", handleFriendRequestRemoved);
}

export function unregisterSocketListeners() {
  socket.off("new-friend-request", handleNewFriendRequest);
  socket.off("friend-request-accepted", handleFriendRequestAccepted);
  socket.off("unfriend", handleUnfriend);
  socket.off("friend-request-declined", handleFriendRequestDeclined);
  socket.off("friend-request-removed", handleFriendRequestRemoved);
}