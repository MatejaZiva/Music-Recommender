import useStore from "../store/store"
import { acceptFriendRequest, declineFriendRequest  } from "../api/friendApi";
import useFriendStore from "../store/usefriendStore";
import { useNavigate } from "react-router-dom";

export default function FriendRequestCard({ user }) {
  const navigate = useNavigate();

  const handleNavigate = () => {
    // Navigacija na profil korisnika
    navigate(`/user/standard/${user.id}`);
  };

  return (
    <div 
      className="friend-request-card" 
      onClick={handleNavigate} 
      style={{ cursor: "pointer" }}
    >
      <div className="request-info">
        <span>{user?.name}</span>
        <small>sent you a request</small>
      </div>
      {/* Dugmad su uklonjena, sad ceo kartica radi navigaciju */}
    </div>
  );
}