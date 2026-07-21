import { useNavigate } from "react-router-dom";
import { useRef, useState, useEffect } from "react";
import useFriendStore from "../store/usefriendStore";
import getImageUrl from "../utils/getImageUrl";
import userAlternative from "../assets/userAlternative.jpg";
import { changeUserBio, updatePicture, updateName } from "../api/userApi"; // <-- DODAT updateName
import {
  sendFriendRequest,
  declineFriendRequest,
  unfriend,
  acceptFriendRequest,
} from "../api/friendApi";
import useStore from "../store/store";
import { sendUnfollow } from "../api/sendInfo/sendUnfollow";
import { sendFollow } from "../api/sendInfo/sendFollow";
import socket from "../socket/socket"; 

import { banUser, unbanUser, deleteUser } from "../api/adminApi"; 
import { BanUser } from "./AdminFunctions";
import { useTranslation } from "react-i18next";
import useMessageStore from "../store/messageStore";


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
  isBanned, 
  isBannedForever, 
}) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const showMessage = useMessageStore((s) => s.showMessage);
  
  const fallbackPicture = userAlternative;
  const [picture, setPicture] = useState(pfp);
  const removeFriendRequest = useFriendStore((s) => s.removeFriendRequest);

  const [localFriendStatus, setLocalFriendStatus] = useState(friendStatus);
  const [localDidISendIt, setLocalDidISendIt] = useState(didISendIt);
  const [localIsFollowing, setLocalIsFollowing] = useState(isFollowing);
  
  // Lokalna stanja za dinamičko ažuriranje UI-ja bez ponovnog učitavanja cele stranice
  const [bannedState, setBannedState] = useState(isBanned);
  const [bannedForeverState, setBannedForeverState] = useState(isBannedForever);

  const [followersCount, setFollowersCount] = useState(numberOfFollowers);

  // ---> NOVO: Stanja za izmenu imena (Double Click Edit) <---
  const [currentName, setCurrentName] = useState(name || "");
  const [nameValue, setNameValue] = useState(name || "");
  const [nameEditMode, setNameEditMode] = useState(false);
  const [savingName, setSavingName] = useState(false);

  const isAdmin = viewingUser === "administrator";

  useEffect(() => {
    setPicture(pfp);
  }, [pfp]);

  useEffect(() => {
    setCurrentName(name || "");
    setNameValue(name || "");
  }, [name]);

  useEffect(() => {
    setLocalIsFollowing(isFollowing);
  }, [isFollowing]);

  useEffect(() => {
    setFollowersCount(numberOfFollowers);
  }, [numberOfFollowers]);

  useEffect(() => {
    setLocalFriendStatus(friendStatus);
    setLocalDidISendIt(didISendIt);
  }, [friendStatus, didISendIt]);

  useEffect(() => {
    setBannedState(isBanned);
    setBannedForeverState(isBannedForever);
  }, [isBanned, isBannedForever]);

  useEffect(() => {
    const handleNewRequest = (data) => {
      const incomingId = typeof data.user === 'object' ? data.user.id : data.user;
      if (incomingId == userId) {
        setLocalFriendStatus("pending");
        setLocalDidISendIt(false);
      }
    };

    const handleAccepted = (data) => {
      const incomingId = typeof data.user === 'object' ? data.user.id : data.user;
      if (incomingId == userId) {
        setLocalFriendStatus("accepted");
      }
    };

    const handleRemovedOrDeclined = (data) => {
      const incomingId = typeof data.user === 'object' ? data.user.id : data.user;
      if (incomingId == userId) {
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

  useEffect(() => {
    setCurrentBio(bio || "");
    setBioValue(bio || "");
  }, [bio]);

  // ---> NOVO: Funkcije za čuvanje i rukovanje izmenom imena <---
const handleSaveName = async () => {
    if (!nameValue.trim() || nameValue === currentName) {
      setNameValue(currentName);
      setNameEditMode(false);
      return;
    }

    setSavingName(true);
    try {
      const res = await updateName({ name: nameValue.trim() });
      
      // Proveravamo res.ok baš kao i kod changeUserBio
      if (res && res.ok) {
        setCurrentName(nameValue.trim());
        setNameEditMode(false);

        // Ažuriramo Zustand store
        useStore.setState((state) => ({
          user: state.user ? { ...state.user, name: nameValue.trim() } : null,
        }));

        showMessage(t("Name updated successfully!"), "success");
      } else {
        showMessage(t("Failed to update name."), "error");
        setNameValue(currentName);
      }
    } catch (err) {
      console.error("Failed to update name:", err);
      showMessage(t("Failed to update name."), "error");
      setNameValue(currentName);
    } finally {
      setSavingName(false);
    }
  };

  const handleKeyDownName = (e) => {
    if (e.key === "Enter") {
      handleSaveName();
    } else if (e.key === "Escape") {
      setNameValue(currentName);
      setNameEditMode(false);
    }
  };

  const handleCreateNewBio = async () => {
    try {
      const res = await changeUserBio(bioValue);
      if (res.ok) {
        setCurrentBio(bioValue);
        setBioEditMod(false);
      } else {
        showMessage(t("Failed to update bio."), "error"); // Ispravljen typo sa greškom
      }
    } catch (err) {
      console.error(err);
      showMessage(t("Something went wrong."), "error"); // Ispravljen typo sa greškom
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
    if (!isFollowingStatus) return t("Follow");
    return t("Unfollow");
  }

  function getFriendButtonText(status, sentIt) {
    if (status === null || status === undefined) return t("Add Friend");
    if (status === "accepted") return t("Unfriend");
    if (status === "pending") {
      if (sentIt) return t("Cancel Request");
      else return t("Accept Request");
    }
  }

  const isFriend = localFriendStatus === "accepted";

  const handleFollowArtist = async (e) => {
    e.stopPropagation();

    const previousFollowingState = localIsFollowing;
    const action = getActionFollow(previousFollowingState);

    setLocalIsFollowing(!previousFollowingState);
    if (action === "follow") {
      setFollowersCount((prev) => prev + 1);
    } else {
      setFollowersCount((prev) => Math.max(0, prev - 1));
    }

    try {
      let res;
      if (action === "follow") {
        res = await sendFollow(userId);
      } else {
        res = await sendUnfollow(userId);
      }

      if (res && res.ok === false) {
        throw new Error("Server error");
      }

    } catch (err) {
      console.error("Follow/Unfollow akcija nije uspela na serveru, vraćam staro stanje:", err);
      setLocalIsFollowing(previousFollowingState);
      if (action === "follow") {
        setFollowersCount((prev) => Math.max(0, prev - 1));
      } else {
        setFollowersCount((prev) => prev + 1);
      }
    }
  };

  const handleFriendAction = async (e) => {
    e.stopPropagation();

    const previousStatus = localFriendStatus;
    const previousDidISendIt = localDidISendIt;

    try {
      const action = getAction(localFriendStatus, localDidISendIt);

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
    } catch (err) {
      console.error("Prava greška pri uploadu:", err);
      showMessage("Greška na serveru. Vraćam staru sliku.", "error");
      setPicture(pfp);
    }
  };

  const handleUnban = async () => {
    try {
      await unbanUser(userId);
      setBannedState(false);
      setBannedForeverState(false);
    } catch (err) {
      console.error("Greška pri unbanu korisnika:", err);
    }
  };

  const handleDeleteUser = async () => {
    if (window.confirm(t("Are you sure you want to permanently delete this user?"))) {
      try {
        await deleteUser(userId);
        navigate(-1); 
      } catch (err) {
        console.error("Greška pri brisanju korisnika:", err);
      }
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
        
        {/* ---> NOVO: Sekcija za ime sa podrškom za Double Click Edit <--- */}
        {nameEditMode ? (
          <input
            type="text"
            className="media-title-input"
            value={nameValue}
            onChange={(e) => setNameValue(e.target.value)}
            onKeyDown={handleKeyDownName}
            onBlur={handleSaveName}
            autoFocus
            disabled={savingName}
            style={{
              fontSize: "2.5rem",
              fontWeight: "bold",
              background: "rgba(0, 0, 0, 0.4)",
              border: "1px solid rgba(255, 255, 255, 0.3)",
              borderRadius: "8px",
              color: "#fff",
              padding: "4px 12px",
              outline: "none",
              width: "100%",
              maxWidth: "400px",
              marginBottom: "8px"
            }}
          />
        ) : (
          <h1 
            className="user-name" 
            onDoubleClick={() => {
              if (isMine) setNameEditMode(true);
            }}
            style={{ 
              cursor: isMine ? "pointer" : "default",
              userSelect: isMine ? "none" : "auto"
            }}
            title={isMine ? t("Double click to edit name") : ""}
          >
            {currentName}

            {!isMine && (
              <>
                {viewingUser === "standard" && type === "standard" && (
                  <button
                    className="glass-button follow-friend-button"
                    onClick={handleFriendAction}
                  >
                    {getFriendButtonText(localFriendStatus, localDidISendIt)}
                  </button>
                )}

                {viewingUser === "standard" && type === "artist" && (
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
        )}

        <h3 className="user-tag">
          #{tag}
          {type === "artist" && <div>{t("Followers")}: {followersCount}</div>}
        </h3>

        {!isMine && isAdmin && (
          <div style={{ 
            marginTop: "15px",
            padding: "15px",
            backgroundColor: "rgba(255, 77, 77, 0.15)",
            border: "2px solid #ff4d4d",
            borderRadius: "12px",
            display: "inline-block",
            boxShadow: "0 0 15px rgba(255, 77, 77, 0.3)"
          }}>
            <span style={{ 
              color: "#ff4d4d", 
              fontWeight: "900", 
              fontSize: "1rem", 
              display: "block", 
              marginBottom: "10px", 
              letterSpacing: "1px" 
            }}>
              {t("ADMIN CONTROLS")}
            </span>

            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
              {!bannedState && !bannedForeverState && (
                <BanUser userId={userId} banAction={banUser} />
              )}

              {(bannedState || bannedForeverState) && (
                <button className="glass-button" onClick={handleUnban}>
                  {t("Unban User")}
                </button>
              )}

              {bannedForeverState && (
                <button 
                  className="glass-button" 
                  style={{ color: "#ff4d4d", borderColor: "#ff4d4d" }} 
                  onClick={handleDeleteUser}
                >
                  {t("Delete User")}
                </button>
              )}
            </div>
          </div>
        )}

        {isMine && !currentBio && !bioEditMod && (
          <button
            className="glass-button"
            style={{ marginTop: 10 }}
            onClick={() => setBioEditMod(true)}
          >
            {t("Add a Bio...")}
          </button>
        )}

        {isMine && currentBio && !bioEditMod && (
          <button
            className="glass-button"
            style={{ marginTop: 10 }}
            onClick={() => setBioEditMod(true)}
          >
            {t("Edit Bio...")}
          </button>
        )}

        {bioEditMod && (
          <>
            <button className="glass-button" onClick={handleCreateNewBio}>
              {t("Accept")}
            </button>

            <button className="glass-button" onClick={handleCancel}>
              {t("Cancel")}
            </button>
          </>
        )}

        {bioEditMod ? (
          <textarea
            className="glass-textarea"
            value={bioValue}
            onChange={(e) => setBioValue(e.target.value)}
            placeholder={t("Write your bio...")}
            maxLength={100}
          />
        ) : (
          <div className="bio">{currentBio}</div>
        )}
      </div>
    </div>
  );
}