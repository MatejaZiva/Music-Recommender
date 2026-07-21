import { create } from "zustand";

const useFriendStore = create((set) => ({
  friends: [],
  friendRequests: [],
  sentRequests: [],
  lastSeenFriendRequestCount: 0,

  setFriends: (friends) => set({ friends }),
  setFriendRequests: (friendRequests) => set({ friendRequests }),
  setSentRequests: (sentRequests) => set({ sentRequests }),
  setLastSeenFriendRequestCount: (c) => set({ lastSeenFriendRequestCount: c }),

  addFriendRequest: (user) =>
    set((state) => {
      const exists = state.friendRequests.some(r => r.id === user.id);
      if (exists) return state;

      return {
        friendRequests: [user, ...state.friendRequests],
      };
    }),

  removeFriendRequest: (id) =>
    set((state) => {
      const newRequests = state.friendRequests.filter(r => r.id !== id);
      return {
        friendRequests: newRequests,
        // REŠENJE ZA SIJANJE: Sprečavamo da lastSeen ostane veći od trenutnog broja zahteva
        lastSeenFriendRequestCount: Math.min(state.lastSeenFriendRequestCount, newRequests.length)
      };
    }),

  addFriend: (user) =>
    set((state) => ({
      friends: [...state.friends, user],
    })),

  removeFriend: (id) =>
    set((state) => ({
      friends: state.friends.filter(f => f.id !== id),
    })),

  onNewFriendRequest: (user) =>
    set((state) => {
      const exists = state.friendRequests.some(r => r.id === user.id);
      if (exists) return state;

      return {
        friendRequests: [user, ...state.friendRequests],
      };
    }),

  onFriendAccepted: (user) =>
    set((state) => {
      const newRequests = state.friendRequests.filter(r => r.id !== user.id);
      return {
        friends: [...state.friends, user],
        friendRequests: newRequests,
        // Smanjujemo i ovde jer zahtev nestaje iz liste kada se prihvati
        lastSeenFriendRequestCount: Math.min(state.lastSeenFriendRequestCount, newRequests.length)
      };
    }),

  onUnfriend: (user) =>
    set((state) => ({
      friends: state.friends.filter(f => f.id !== user.id),
    })),

  onRequestDeclined: (user) =>
    set((state) => ({
      sentRequests: state.sentRequests.filter(r => r.id !== user.id),
    })),
}));

export default useFriendStore;