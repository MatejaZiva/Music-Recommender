import { useNavigate } from "react-router-dom";
import getImageUrl from "../../utils/getImageUrl";
import userFallback from "../../assets/userAlternative.jpg";
import { sendFriendRequest, declineFriendRequest, unfriend } from "../../api/friendApi";
import useStore from "../../store/store"; 

export default function UserCard({ user }) {
  const navigate = useNavigate();
  
  const friends = useStore((state) => state.friends);
  const sentRequests = useStore((state) => state.sentRequests);
  const setSentRequests = useStore((state) => state.setSentRequests);
  const setFriends = useStore((state) => state.setFriends);

  const imgSrc = getImageUrl(user.pictureLocation) || userFallback;

  const isFriend = friends.some((f) => f.id === user.id);
  const hasSentRequest = sentRequests.some((r) => r.id === user.id);

  const handleFriendAction = async (e) => {
    e.stopPropagation(); 
    
    try {
      if (isFriend) {
        await unfriend(user.id);
        setFriends(friends.filter((f) => f.id !== user.id));
      } else if (hasSentRequest) {
        await declineFriendRequest(user.id, false);
        setSentRequests(sentRequests.filter((r) => r.id !== user.id));
      } else {
        await sendFriendRequest(user.id);
        setSentRequests([...sentRequests, user]);
      }
    } catch (err) {
      console.error("Akcija nije uspela:", err);
    }
  };

  const handleClick = async () => {
    try {
      navigate(`/user/${user.typeOfUser}/${user.id}`); 
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="user-card clickable" onClick={handleClick}>
      <div className="user-avatar">
        <img
          src={imgSrc}
          alt={user.name}
          onError={(e) => (e.currentTarget.src = userFallback)}
        />
      </div>
      
      <button className="glass-button" onClick={handleFriendAction}>
        {/* Ispravljeni tekstovi */}
        {isFriend ? "Unfriend" : hasSentRequest ? "Cancel Request" : "Add friend"}
      </button>

      <div className="user-name-small">{user.name}</div>
    </div>
  );
}