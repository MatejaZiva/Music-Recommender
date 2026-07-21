import socket from "../socket/socket";
import useFriendStore from "../store/usefriendStore";
import useNotificationStore from "../store/useNotificationStore";

// ==========================================
// UNIVERZALNI HELPER ZA VAĐENJE PODATAKA
// ==========================================
// Traži sliku, ime i ID u svim mogućim varijacijama koje backend može da pošalje
function extractSourceInfo(data, rawNotif = {}) {
  const source = 
    data?.user || 
    data?.artist || 
    data?.artistInfo || 
    data?.albumArtistInfo || // <-- DODATO: Backend šalje ovo za albume/singlove
    data?.sender || 
    data?.commentInfo?.user ||
    rawNotif?.user || 
    rawNotif?.sender || 
    data || 
    {};

  return {
    // DODATO source.artistId
    id: source.id || source._id || source.userId || source.artistId || rawNotif.sourceUserId || rawNotif.userId || data?.sourceUserId || "",
    // DODATO source.artistName
    name: source.username || source.name || source.artistName || source.displayName || rawNotif.sourceUserName || rawNotif.name || data?.sourceUserName || "Korisnik",
    image: source.pictureLocation || source.profileImageUrl || source.avatar || source.image || rawNotif.pictureLocation || rawNotif.image || data?.pictureLocation || ""
  };
}

// ==========================================
// FRIEND STORE HANDLERI
// ==========================================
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

// ==========================================
// NOTIFICATION HANDLERI (USKLAĐENI SA UI)
// ==========================================

function handleNewFollower(data) {
  const rawNotif = data?.notification || data || {};
  const source = extractSourceInfo(data, rawNotif);
  
  const normalizedNotif = {
    notificationsId: rawNotif.notificationsId || crypto.randomUUID(),
    notificationType: "new_follower",
    entityId: rawNotif.entityId || source.id,
    sourceUserId: source.id, // Ključno za rutiranje na profil!
    sourceUserName: source.name,
    pictureLocation: source.image,
    message: "je počeo/la da te prati", // Usklađeno sa NotificationList.jsx
    createdAt: rawNotif.createdAt || new Date().toISOString()
  };

  useNotificationStore.getState().addRawNotification(normalizedNotif, normalizedNotif.message);
}

function handleFriendRequestAccepted(data) {
  const rawNotif = data?.notification || data || {};
  const user = data?.user;
  
  if (user) {
    useFriendStore.getState().onFriendAccepted(user);
  }

  const source = extractSourceInfo(data, rawNotif);

  const normalizedNotif = {
    notificationsId: rawNotif.notificationsId || crypto.randomUUID(),
    notificationType: "friend_request_accepted",
    entityId: rawNotif.entityId || source.id,
    sourceUserId: source.id,
    sourceUserName: source.name,
    pictureLocation: source.image,
    message: "prihvatio/la je tvoj zahtev za prijateljstvo",
    createdAt: rawNotif.createdAt || new Date().toISOString()
  };

  useNotificationStore.getState().addRawNotification(normalizedNotif, normalizedNotif.message);
}

function handleAlbumRelease(data) {
  const rawNotif = data?.notification || data || {};
  const source = extractSourceInfo(data, rawNotif);

  const normalizedNotif = {
    notificationsId: rawNotif.notificationsId || crypto.randomUUID(),
    notificationType: "album_release",
    // DODATO: hvatanje albumId-a iz albumArtistInfo objekta!
    entityId: rawNotif.entityId || data?.albumArtistInfo?.albumId || data?.albumId || data?.album?.id || source.id,
    sourceUserId: source.id,
    sourceUserName: source.name,
    pictureLocation: source.image || data?.album?.coverImage || "",
    message: "je objavio/la novi album",
    createdAt: rawNotif.createdAt || new Date().toISOString()
  };

  useNotificationStore.getState().addRawNotification(normalizedNotif, normalizedNotif.message);
}

function handleSingleRelease(data) {
  const rawNotif = data?.notification || data || {};
  const source = extractSourceInfo(data, rawNotif);

  const normalizedNotif = {
    notificationsId: rawNotif.notificationsId || crypto.randomUUID(),
    notificationType: "single_release",
    // DODATO: Za singlove rutiranje u UI ide na /catalog/album/, pa nam treba albumId!
    entityId: rawNotif.entityId || data?.albumArtistInfo?.albumId || data?.songId || data?.song?.id || source.id,
    sourceUserId: source.id,
    sourceUserName: source.name,
    pictureLocation: source.image || data?.song?.coverImage || "",
    message: "je objavio/la novi singl",
    createdAt: rawNotif.createdAt || new Date().toISOString()
  };

  useNotificationStore.getState().addRawNotification(normalizedNotif, normalizedNotif.message);
}

function handleSingleRelease(data) {
  const rawNotif = data?.notification || data || {};
  const source = extractSourceInfo(data, rawNotif);

  const normalizedNotif = {
    notificationsId: rawNotif.notificationsId || crypto.randomUUID(),
    notificationType: "single_release",
    entityId: rawNotif.entityId || data?.songId || data?.song?.id || source.id,
    sourceUserId: source.id,
    sourceUserName: source.name,
    pictureLocation: source.image || data?.song?.coverImage || "",
    message: "je objavio/la novi singl",
    createdAt: rawNotif.createdAt || new Date().toISOString()
  };

  useNotificationStore.getState().addRawNotification(normalizedNotif, normalizedNotif.message);
}

function handleCustomNotification(data) {
  if (!data) return;
  const rawNotif = data?.notification || data || {};
  
  // Ekstraktor će naći sliku čak i ako je artist pod data.artist umesto data.artistInfo
  const source = extractSourceInfo(data, rawNotif);

  const normalizedNotif = {
    notificationsId: rawNotif.notificationsId || data.notificationsId || crypto.randomUUID(),
    notificationType: rawNotif.notificationType || data.type || "custom",
    entityId: rawNotif.entityId || data.entityId || data.targetId || source.id,
    sourceUserId: source.id,
    sourceUserName: source.name || "Artist",
    pictureLocation: source.image, // Ovde je rešen problem prazne slike!
    message: rawNotif.message || data.message || "ti je poslao/la poruku",
    createdAt: rawNotif.createdAt || data.createdAt || new Date().toISOString()
  };

  useNotificationStore.getState().addRawNotification(normalizedNotif, normalizedNotif.message);
}

function handleCommentLiked(data) {
  if (!data) return;
  const rawNotif = data?.notification || data || {};
  const source = extractSourceInfo(data, rawNotif);

  const normalizedNotif = {
    notificationsId: rawNotif.notificationsId || crypto.randomUUID(),
    notificationType: "comment_like",
    // ISPRAVKA: dodato data.commentInfo?.songid (malo 'i') jer tako backend šalje
    entityId: rawNotif.entityId || data.commentInfo?.songid || data.commentInfo?.songId || data.commentInfo?.id,
    sourceUserId: source.id,
    sourceUserName: source.name,
    pictureLocation: source.image,
    message: "je lajkovao/la tvoj komentar",
    createdAt: rawNotif.createdAt || new Date().toISOString()
  };

  useNotificationStore.getState().addRawNotification(normalizedNotif, normalizedNotif.message);
}

function handleNewNotification(data) {
  const rawNotif = data?.notification || data;
  if (!rawNotif) return;
  
  const source = extractSourceInfo(data, rawNotif);
  
  const normalizedNotif = {
    ...rawNotif,
    notificationsId: rawNotif.notificationsId || crypto.randomUUID(),
    sourceUserId: source.id,
    sourceUserName: source.name,
    pictureLocation: source.image || rawNotif.pictureLocation || "",
    createdAt: rawNotif.createdAt || new Date().toISOString()
  };

  useNotificationStore.getState().addRawNotification(normalizedNotif, rawNotif.message || "Nova notifikacija");
}

// ==========================================
// REGISTRACIJA LISTENERA
// ==========================================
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