import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

import getImageUrl from "../utils/getImageUrl";
import userAlternative from "../assets/userAlternative.jpg";
import { changeUserBio } from "../api/userApi";
import { sendFriendRequest, declineFriendRequest, unfriend } from "../api/friendApi";
import useStore from "../store/store";

export default function UserHeader({
  pfp,
  bio,
  tag,
  name,
  editMode,
  isMine,
  type,
  numberOfFollowers,
  userId,
}) {
  const navigate = useNavigate();

  const friends = useStore((state) => state.friends);
  const sentRequests = useStore((state) => state.sentRequests);
  const setSentRequests = useStore((state) => state.setSentRequests);
  const setFriends = useStore((state) => state.setFriends);

  const fallbackPicture = userAlternative;
  const imgSrc = getImageUrl(pfp) || fallbackPicture;

  const [bioEditMod, setBioEditMod] = useState(false);
  const [currentBio, setCurrentBio] = useState(bio || "");
  const [bioValue, setBioValue] = useState(bio || "");

  useEffect(() => {
    setCurrentBio(bio || "");
    setBioValue(bio || "");
  }, [bio]);

  const handleCreateNewBio = async () => {
    try {
      const res = await changeUserBio(bioValue);

      if (res.ok) {
        setCurrentBio(bioValue);
        setBioEditMod(false);
      } else {
        alert("Failed to update bio.");
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong.");
    }
  };

  const handleCancel = () => {
    setBioValue(currentBio);
    setBioEditMod(false);
  };

  // Logika za prijatelje - koristimo == jer userId može biti string iz URL-a
  const isFriend = friends.some((f) => f.id == userId);
  const hasSentRequest = sentRequests.some((r) => r.id == userId);

  const handleFriendAction = async (e) => {
    e.stopPropagation();

    try {
      if (isFriend) {
        await unfriend(userId);
        setFriends(friends.filter((f) => f.id != userId));
      } else if (hasSentRequest) {
        await declineFriendRequest(userId, false);
        setSentRequests(sentRequests.filter((r) => r.id != userId));
      } else {
        await sendFriendRequest(userId);
        // Pošto ovde nemamo ceo objekat korisnika, prosleđujemo poznate podatke
        setSentRequests([
          ...sentRequests,
          { id: userId, name, pictureLocation: pfp, uniquetag: tag, typeOfUser: type },
        ]);
      }
    } catch (err) {
      console.error("Akcija nije uspela:", err);
    }
  };

  return (
    <div className="user-header">
      <img
        src={imgSrc}
        alt="Icon"
        className="user-icon"
        onError={(e) => {
          e.target.src = userAlternative;
        }}
      />

      <div className="user-info">
        <h1 className="user-name">
          {name}

          {!isMine && (
            <>
              {type === "standard" && (
                <button
                  className="glass-button follow-friend-button"
                  onClick={handleFriendAction}
                >
                  {isFriend ? "Unfriend" : hasSentRequest ? "Cancel Request" : "Add friend"}
                </button>
              )}

              {type === "artist" && (
                <button className="glass-button follow-friend-button">
                  Follow
                </button>
              )}
            </>
          )}
        </h1>

        <h3 className="user-tag user-info">
          #{tag}
          {type === "artist" && <div>Followers: {numberOfFollowers}</div>}
        </h3>

        {isMine && !currentBio && !bioEditMod && (
          <button
            className="glass-button"
            style={{ marginTop: 10 }}
            onClick={() => setBioEditMod(true)}
          >
            Add a Bio...
          </button>
        )}

        {isMine && currentBio && !bioEditMod && (
          <button
            className="glass-button"
            style={{ marginTop: 10 }}
            onClick={() => setBioEditMod(true)}
          >
            Edit Bio...
          </button>
        )}

        {bioEditMod && (
          <>
            <button className="glass-button" onClick={handleCreateNewBio}>
              Accept
            </button>

            <button className="glass-button" onClick={handleCancel}>
              Cancel
            </button>
          </>
        )}

        {bioEditMod ? (
          <textarea
            className="glass-textarea"
            value={bioValue}
            onChange={(e) => setBioValue(e.target.value)}
            placeholder="Write your bio..."
            maxLength={100}
          />
        ) : (
          <div className="bio">{currentBio}</div>
        )}
      </div>
    </div>
  );
}