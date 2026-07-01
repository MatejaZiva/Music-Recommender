import useStore from "../store/store"
import { acceptFriendRequest, declineFriendRequest  } from "../api/friendApi";

export default function FriendRequestCard({ user }) {
    
    const removeFriendRequest = useStore((s) => s.removeFriendRequest);
    const handleDeclineRequest = async () => {
  try {
    await declineFriendRequest(user.id, true);
    removeFriendRequest(user.id);
  } catch (err) {
    console.error(err);
  }
};

    const handleAcceptRequest = async () => {
  try {
    await acceptFriendRequest(user.id);
    removeFriendRequest(user.id);
  } catch (err) {
    console.error(err);
  }
};

    return (
    <>
    <div className="friend-request-card">
      {user?.name}
      <button className="glass-button" onClick={handleDeclineRequest}>X</button>
      <button className="glass-button" onClick={handleAcceptRequest}>✓</button>
    </div>
    </>
  );
}