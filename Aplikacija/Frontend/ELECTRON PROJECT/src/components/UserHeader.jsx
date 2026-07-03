import { useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import useFriendStore from "../store/usefriendStore";
import getImageUrl from "../utils/getImageUrl";
import userAlternative from "../assets/userAlternative.jpg";
import { changeUserBio, updatePicture } from "../api/userApi";
import {
  sendFriendRequest,
  declineFriendRequest,
  unfriend,
  acceptFriendRequest,
} from "../api/friendApi";
import useStore from "../store/store";
import { sendUnfollow } from "../api/sendInfo/sendUnfollow";
import { sendFollow } from "../api/sendInfo/sendFollow";
import socket from "../socket/socket"; // Dodato za live update na stranici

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
  friendStatus,
  didISendIt,
  viewingUser,
  isFollowing,
}) {
  const navigate = useNavigate();

  const fallbackPicture = userAlternative;
  const [picture, setPicture] = useState(pfp);
  const removeFriendRequest = useFriendStore((s) => s.removeFriendRequest);

  // Lokalna stanja za live UI (Friendship)
  const [localFriendStatus, setLocalFriendStatus] = useState(friendStatus);
  const [localDidISendIt, setLocalDidISendIt] = useState(didISendIt);

  // Lokalno stanje za follow da bi se UI menjao instantno
  const [localIsFollowing, setLocalIsFollowing] = useState(isFollowing);

  useEffect(() => {
    setPicture(pfp);
  }, [pfp]);

  // Sinkronizacija lokalnih stanja kada se props promene pri inicijalnom učitavanju
  useEffect(() => {
    setLocalIsFollowing(isFollowing);
  }, [isFollowing]);

  useEffect(() => {
    setLocalFriendStatus(friendStatus);
    setLocalDidISendIt(didISendIt);
  }, [friendStatus, didISendIt]);

  // LIVE SOCKET LISTENERS (Ažurira ekran ako DRUGI korisnik uradi nešto dok ga gledamo)
// LIVE SOCKET LISTENERS
  useEffect(() => {
    console.log("🎧 UserHeader soketi aktivirani. Slušam dešavanja za usera:", userId);

const handleNewRequest = (data) => {
  // Ovo izvlači ID bez obzira da li je data.user broj ili {id: 12}
  const incomingId = typeof data.user === 'object' ? data.user.id : data.user;
  
  if (incomingId == userId) {
    console.log("✅ [UserHeader] Menjam UI u pending");
    setLocalFriendStatus("pending");
    setLocalDidISendIt(false);
  }
};

const handleAccepted = (data) => {
  const incomingId = typeof data.user === 'object' ? data.user.id : data.user;
  
  if (incomingId == userId) {
    console.log("✅ [UserHeader] Menjam UI u accepted");
    setLocalFriendStatus("accepted");
  }
};

const handleRemovedOrDeclined = (data) => {
  console.log("📥 [UserHeader] Stigao socket: unfriend/removed/declined", data);
  
  // KLJUČNA PROMENA OVDE
  const incomingId = typeof data.user === 'object' ? data.user.id : data.user;

  if (incomingId == userId) {
    console.log("✅ [UserHeader] Vraćam UI na Add Friend");
    setLocalFriendStatus(null);
    setLocalDidISendIt(null);
  }
};

    socket.on("new-friend-request", handleNewRequest);
    socket.on("friend-request-accepted", handleAccepted);
    socket.on("unfriend", handleRemovedOrDeclined);
    socket.on("friend-request-declined", handleRemovedOrDeclined);
    socket.on("friend-request-removed", handleRemovedOrDeclined);

    return () => {
      socket.off("new-friend-request", handleNewRequest);
      socket.off("friend-request-accepted", handleAccepted);
      socket.off("unfriend", handleRemovedOrDeclined);
      socket.off("friend-request-declined", handleRemovedOrDeclined);
      socket.off("friend-request-removed", handleRemovedOrDeclined);
    };
  }, [userId]);

  const isBlob = typeof picture === "string" && picture.startsWith("blob:");
  const imgSrc = isBlob ? picture : getImageUrl(picture) || fallbackPicture;

  const [bioEditMod, setBioEditMod] = useState(false);
  const [currentBio, setCurrentBio] = useState(bio || "");
  const [bioValue, setBioValue] = useState(bio || "");

  const fileInputRef = useRef(null);
  let showedNumberOfFollowers = numberOfFollowers;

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

  function getAction(status, sentIt) {
    if (!status) return "send";
    if (status === "accepted") return "unfriend";
    if (status === "pending" && sentIt) return "cancel";
    if (status === "pending" && !sentIt) return "accept";
  }

  function getActionFollow(isFollowingStatus) {
    if (!isFollowingStatus) return "follow";
    return "unfollow";
  }

  function getActionFollowText(isFollowingStatus) {
    if (!isFollowingStatus) return "Follow";
    return "Unfollow";
  }

  function getFriendButtonText(status, sentIt) {
    if (status === null || status === undefined) return "Add Friend";
    if (status === "accepted") return "Unfriend";
    if (status === "pending") {
      if (sentIt) return "Cancel Request";
      else return "Accept Request";
    }
  }

  // Live indikator da li smo prijatelji (zeleni sjaj oko slike)
  const isFriend = localFriendStatus === "accepted";

  const handleFollowArtist = async (e) => {
    e.stopPropagation();

    const previousFollowingState = localIsFollowing;
    setLocalIsFollowing(!previousFollowingState);

    try {
      const action = getActionFollow(previousFollowingState);
      if (action === "follow") {
        await sendFollow(userId);
        showedNumberOfFollowers++;
      }
      if (action === "unfollow") {
        await sendUnfollow(userId);
        showedNumberOfFollowers--;
      }
    } catch (err) {
      setLocalIsFollowing(previousFollowingState); // Rollback u slučaju greške
    }
  };

  const handleFriendAction = async (e) => {
    e.stopPropagation();

    const previousStatus = localFriendStatus;
    const previousDidISendIt = localDidISendIt;

    try {
      const action = getAction(localFriendStatus, localDidISendIt);

      // Optimističko UI osvežavanje čim TI klikneš (odmah menja dugme)
      if (action === "unfriend") {
        setLocalFriendStatus(null);
        removeFriendRequest(userId);
        await unfriend(userId);
      }
      if (action === "cancel") {
        setLocalFriendStatus(null);
        setLocalDidISendIt(null);
        removeFriendRequest(userId);
        await declineFriendRequest(userId, false);
      }
      if (action === "send") {
        setLocalFriendStatus("pending");
        setLocalDidISendIt(true);
        await sendFriendRequest(userId);
      }
      if (action === "accept") {
        setLocalFriendStatus("accepted");
        await acceptFriendRequest(userId);
      }
    } catch (err) {
      console.error("Akcija nije uspela:", err);
      // Vraćamo stanje na staro ako padne zahtev ka bazi
      setLocalFriendStatus(previousStatus);
      setLocalDidISendIt(previousDidISendIt);
    }
  };

  const handleImageClick = () => {
    if (isMine && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const localImageUrl = URL.createObjectURL(file);
    setPicture(localImageUrl);

    const formData = new FormData();
    formData.append("picture", file);

    try {
      const res = await updatePicture(formData);
      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`);
      }
      console.log("Slika uspešno sačuvana na serveru!");
    } catch (err) {
      console.error("Prava greška pri uploadu:", err);
      alert("Greška na serveru. Vraćam staru sliku.");
      setPicture(pfp);
    }
  };

  return (
    <div className="user-header">
      <img
        src={imgSrc}
        alt="Icon"
        className={`user-icon ${isFriend ? "green-text-glow" : ""}`}
        style={{ aspectRatio: "1/1", cursor: isMine ? "pointer" : "default" }}
        onClick={handleImageClick}
        onError={(e) => {
          e.target.src = userAlternative;
        }}
      />

      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={handleFileChange}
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
                  {/* Koristimo LOKALNA stanja za iscrtavanje dugmeta */}
                  {getFriendButtonText(localFriendStatus, localDidISendIt)}
                </button>
              )}

              {type === "artist" && viewingUser === "standard" && (
                <button
                  className="glass-button follow-friend-button"
                  onClick={handleFollowArtist}
                >
                  {getActionFollowText(localIsFollowing)}
                </button>
              )}
            </>
          )}
        </h1>

        <h3 className="user-tag user-info">
          #{tag}
          {type === "artist" && <div>Followers: {showedNumberOfFollowers}</div>}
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