import { useEffect, useState } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import useStore from "../../store/store";
import useFriendStore from "../../store/usefriendStore";
import useNotificationStore from "../../store/useNotificationStore";
import useLanguageStore from "../../store/languageStore"; 
import { useTranslation } from "react-i18next";
import { SearchIcon, Globe, Users, Bell, BellDot } from "lucide-react";
import FriendRequestList from "../friendRequestList";
import UniversalMenu from "../reusable/UniversalMenu";
import NotificationList from "../NotificationList";
// IMPORTUJ FUNKCIJU ZA FETCH (prepavi putanju ako je potrebno)
import { getFriendRequests } from "../../api/friendApi"; 

const MAX_LEN = 50;

export default function Search() {
  const { t, i18n } = useTranslation();
  const setZustandLanguage = useLanguageStore((s) => s.setLanguage); 

  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const [focused, setFocused] = useState(false);
  const [open, setOpen] = useState(false);

  const [input, setInput] = useState(params.get("name") || "");
  const user = useStore((s) => s.user);

  const notifications = useNotificationStore((s) => s.notifications);
  const unreadNotificationCount = useNotificationStore((s) => s.unreadCount);
  const markAllAsRead = useNotificationStore((s) => s.markAllAsRead);
  const hasNewNotifications = unreadNotificationCount > 0;

  const currentRoute = useFriendStore((s) => s.currentRoute);
  const setLastSeenFriendRequestCount = useFriendStore((s) => s.setLastSeenFriendRequestCount);
  const setFriendRequests = useFriendStore((s) => s.setFriendRequests); // Da možemo da upišemo fetch-ovane
  const friendRequests = useFriendStore((s) => s.friendRequests);
  const lastSeen = useFriendStore((s) => s.lastSeenFriendRequestCount) ?? 0;

  const [openFriendRequests, setOpenFriendRequests] = useState(false);
  const [openNotifications, setOpenNotifications] = useState(false);

  const hasNew = friendRequests.length > lastSeen;

  const changeLanguage = async (lang) => {
    await i18n.changeLanguage(lang);
    if (setZustandLanguage) {
      setZustandLanguage(lang);
    }
    if (window.electronAPI) {
      await window.electronAPI.setLanguage(lang);
    }
    setOpen(false);
  };

  // NOVA FUNKCIJA ZA OTVARANJE I FETCH-OVANJE
  const handleToggleFriendRequests = async () => {
    const willOpen = !openFriendRequests;
    setOpenFriendRequests(willOpen);
    setOpenNotifications(false);

    if (willOpen) {
      try {
        const res = await getFriendRequests();
        if (res.ok) {
          const data = await res.json();
          setFriendRequests(data); // Stavljamo sveže podatke u store
          setLastSeenFriendRequestCount(data.length); // Gasimo "sijanje" jer su upravo pregledani
        }
      } catch (error) {
        console.error("Greška pri dohvatanju friend requestova:", error);
      }
    }
  };

  useEffect(() => {
    // Ovo i dalje čuva poslednji count ukoliko socket u međuvremenu ažurira listu dok je menu otvoren
    if (openFriendRequests) {
      setLastSeenFriendRequestCount(friendRequests.length);
    }
  }, [openFriendRequests, friendRequests.length, setLastSeenFriendRequestCount]);

  useEffect(() => {
    if (openNotifications && hasNewNotifications) {
      markAllAsRead();
    }
  }, [openNotifications, hasNewNotifications, markAllAsRead]);

  useEffect(() => {
    if (!focused) return;
    const timeout = setTimeout(() => {
      if (input.trim().length >= 3 && focused) {
        navigate(`/search?name=${encodeURIComponent(input)}`, {
          replace: true,
        });
      }
    }, 400);
    return () => clearTimeout(timeout);
  }, [input, navigate, focused]);

  return (
    <div className="topnav">
      <div className="menu-wrapper">
        <button
          className="glass-button"
          onClick={(e) => {
            e.stopPropagation();
            setOpen((p) => !p);
          }}
          role="button"
        >
          <Globe />
        </button>

        <UniversalMenu
          open={open}
          onClose={() => setOpen(false)}
          items={[
            { label: t("Serbian"), onClick: () => changeLanguage("sr") },
            { label: t("English"), onClick: () => changeLanguage("en") },
          ]}
        />
      </div>

      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={t("Search...")}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          setInput("");
        }}
      />
      <div className="glass-button">
        <SearchIcon className={`${currentRoute === "/search" ? "active-icon" : ""}`} />
      </div>

      {(user?.typeOfUser === "standard" || user?.typeOfUser === "artist") && (
        <div className="relative inline-flex items-center"> 
          <button className="glass-button relative" 
            onClick={() => {
              setOpenNotifications((prev) => !prev);
              setOpenFriendRequests(false);
            }}
          >
            {hasNewNotifications ? <BellDot className="active-icon" /> : <Bell />}
            {hasNewNotifications && (
              <span className="notification-badge">{unreadNotificationCount}</span>
            )}
          </button>
          
          {openNotifications && (
            <NotificationList closeMenu={() => setOpenNotifications(false)} />
          )}
        </div>
      )}

      {user?.typeOfUser === "standard" && (
        <div className="relative inline-flex items-center"> 
          {/* OVDE SADA POZIVAMO NAŠU NOVU FUNKCIJU UMESTO OBIČNOG SET-a */}
          <button className="glass-button" onClick={handleToggleFriendRequests}>
            <Users className={hasNew ? "active-icon" : ""} />
          </button>
          
          {openFriendRequests && (
            <FriendRequestList closeMenu={() => setOpenFriendRequests(false)} />
          )}
        </div>
      )}
    </div>
  );
}