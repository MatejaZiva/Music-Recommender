import socket from "../socket/socket";
import useStore from "../store/store";


//***FRIENDS***
function handleNewFriendRequest(data) {
  const user = data?.user;
  if (!user) return;

  const store = useStore.getState();

  const current = store.friendRequests;

  const exists = current.some(r => r.id === user.id);
  if (exists) return;

  store.setFriendRequests([user, ...current]);
}

function handleFriendRequestAccepted(data) {
  console.log("friend-request-accepted:", data);

  useStore.getState().setFriends([
    ...useStore.getState().friends,
    data.user,
  ]);

  useStore.getState().setFriendRequests(
    useStore.getState().friendRequests.filter(
      (r) => r.id !== data.user.id
    )
  );
}

function handleUnfriend(data) {
  console.log("unfriend:", data);

  useStore.getState().setFriends(
    useStore.getState().friends.filter(
      (f) => f.id !== data.user.id
    )
  );

  useStore.getState().setSentRequests(
    useStore.getState().sentRequests.filter(
      (r) => r.id !== data.user.id
    )
  );
}

function handleFriendRequestDeclined(data) {
  console.log("friend-request-declined:", data);

  useStore.getState().setSentRequests(
    useStore.getState().sentRequests.filter(
      (r) => r.id !== data.user.id
    )
  );
}

function handleFriendRequestRemoved(data) {
  console.log("friend-request-removed:", data);

  useStore.getState().setFriendRequests(
    useStore.getState().friendRequests.filter(
      (r) => r.id !== data.user.id
    )
  );
}

export function registerSocketListeners() {
    //***FRIENDS***
  socket.off("new-friend-request", handleNewFriendRequest);
  socket.off("friend-request-accepted", handleFriendRequestAccepted);
  socket.off("unfriend", handleUnfriend);
  socket.off("friend-request-declined", handleFriendRequestDeclined);
  socket.off("friend-request-removed", handleFriendRequestRemoved);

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