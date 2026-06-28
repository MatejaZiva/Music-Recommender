import { useNavigate } from "react-router-dom";
import getImageUrl from "../../utils/getImageUrl";
import userFallback from "../../assets/userAlternative.jpg";
import { sendFriendRequest } from "../../api/friendApi";

export default function UserCard({ user }) {
  const navigate = useNavigate();

  const imgSrc = getImageUrl(user.pictureLocation) || userFallback;

  const handleClick = () => {
    sendFriendRequest(user.id)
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

      <div className="user-name">
        {user.name}
      </div>
    </div>
  );
}