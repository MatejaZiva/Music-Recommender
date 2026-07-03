import useFriendStore from "../store/usefriendStore";
import FriendRequestCard from "./FriendRequestCard";

export default function FriendRequestList({ closeMenu }) {
  const requests = useFriendStore(s => s.friendRequests);

  return (
    <div className="friend-request-list">
      {requests.length === 0 && <p>No new requests</p>}
      {requests.map(user => (
        <div key={user?.id} onClick={closeMenu}> 
            <FriendRequestCard user={user} />
        </div>
      ))}
    </div>
  );
}