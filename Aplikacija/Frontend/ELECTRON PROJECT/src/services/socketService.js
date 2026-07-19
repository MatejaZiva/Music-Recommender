import socket from "../socket/socket";
import useFriendStore from "../store/usefriendStore";
import useNotificationStore from "../store/useNotificationStore";

function handleNewFriendRequest(data) {
  const user = data?.user;
  if (!user) return;
  useFriendStore.getState().onNewFriendRequest(user);
}

function handleUnfriend(data) {
  const user = data?.user;
  if (!user) return;
  useFriendStore.getState().onUnfriend(user);
}

function handleFriendRequestDeclined(data) {
  const user = data?.user;
  if (!user) return;
  useFriendStore.getState().onRequestDeclined(user);
}

function handleFriendRequestRemoved(data) {
  const user = data?.user;
  if (!user) return;
  useFriendStore.getState().removeFriendRequest(user.id);
}

function handleNewFollower(data) {
  const rawNotification = data?.notification || data;
  
  if (!rawNotification.notificationsId && data?.user) {
    const customNotif = {
      notificationsId: crypto.randomUUID(),
      notificationType: "new_follower",
      entityId: data.user.id || data.user._id,
      sourceUserName: data.user.username || data.user.name || "Neko",
      pictureLocation: data.user.pictureLocation || data.user.profileImageUrl,
      message: "te sada prati",
      createdAt: new Date().toISOString()
    };
    useNotificationStore.getState().addRawNotification(customNotif, "te sada prati");
    return;
  }

  useNotificationStore.getState().addRawNotification(rawNotification, "te sada prati");
}

function handleFriendRequestAccepted(data) {
  const rawNotification = data?.notification || data; 
  const user = data?.user;
  
  if (user) {
    useFriendStore.getState().onFriendAccepted(user);
  }
  useNotificationStore.getState().addRawNotification(rawNotification, "prihvatio/la je tvoj zahtev za prijateljstvo");
}

function handleAlbumRelease(data) {
  const rawNotification = data?.notification || data;
  useNotificationStore.getState().addRawNotification(rawNotification, "je objavio/la novi album");
}
function handleSingleRelease(data) {
  const rawNotification = data?.notification || data;
  useNotificationStore.getState().addRawNotification(rawNotification, "je objavio/la novi singl");
}

function handleCustomNotification(data) {
  if (!data) return;

  const customNotif = {
    notificationsId: data.notificationsId || crypto.randomUUID(),
    notificationType: data.type || "custom",
    entityId: data.artistInfo?.id, 
    sourceUserName: data.artistInfo?.name || "Artist", 
    pictureLocation: data.artistInfo?.pictureLocation, 
    message: data.message || "ti je poslao poruku", 
    createdAt: new Date().toISOString()
  };

  useNotificationStore.getState().addRawNotification(customNotif, customNotif.message);
}

function handleCommentLiked(data) {
  if (!data) return;

  const rawNotification = {
    notificationsId: crypto.randomUUID(), 
    notificationType: "comment_like",
    entityId: data.commentInfo?.id, 
    sourceUserName: data.user?.username || data.user?.name || "Neko", 
    pictureLocation: data.user?.pictureLocation || data.user?.profileImageUrl, 
    message: "je lajkovao/la tvoj komentar", 
    createdAt: new Date().toISOString()
  };

  useNotificationStore.getState().addRawNotification(rawNotification, "je lajkovao/la tvoj komentar");
}

function handleNewNotification(data) {
  const rawNotification = data?.notification || data;
  if (!rawNotification) return;
  
  useNotificationStore.getState().addRawNotification(rawNotification, rawNotification.message || "Nova notifikacija");
}
export function registerSocketListeners() {
  unregisterSocketListeners();

  socket.onAny((eventName, ...args) => {
    console.log(`[SOCKET RECEIVED] Događaj: ${eventName}`, args);
  });

  socket.on("new-friend-request", handleNewFriendRequest);
  socket.on("unfriend", handleUnfriend);
  socket.on("friend-request-declined", handleFriendRequestDeclined);
  socket.on("friend-request-removed", handleFriendRequestRemoved);
  
  socket.on("new-follower", handleNewFollower);
  socket.on("friend-request-accepted", handleFriendRequestAccepted);
  socket.on("album-published", handleAlbumRelease); 
  socket.on("single-published", handleSingleRelease);
  socket.on("custom-notification", handleCustomNotification);
  socket.on("comment-liked", handleCommentLiked);
  
  socket.on("new-notification", handleNewNotification); 
}

export function unregisterSocketListeners() {
  socket.off("new-friend-request", handleNewFriendRequest);
  socket.off("unfriend", handleUnfriend);
  socket.off("friend-request-declined", handleFriendRequestDeclined);
  socket.off("friend-request-removed", handleFriendRequestRemoved);
  
  socket.off("new-follower", handleNewFollower);
  socket.off("friend-request-accepted", handleFriendRequestAccepted);
  socket.off("album-published", handleAlbumRelease);
  socket.off("single-published", handleSingleRelease);
  socket.off("custom-notification", handleCustomNotification);
  socket.off("comment-liked", handleCommentLiked);
  
  socket.off("new-notification", handleNewNotification);
}