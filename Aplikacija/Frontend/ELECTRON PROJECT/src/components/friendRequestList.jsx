import useStore from "../store/store";
import FriendRequestCard from "./FriendRequestCard";

export default function FriendRequestList() {
  const requests = useStore(s => s.friendRequests);

  return (
    <div className="friend-request-list">
      {requests.map(user => (
        <FriendRequestCard
          key={user?.id}
          user={user}
        />
      ))}
    </div>
  );
}