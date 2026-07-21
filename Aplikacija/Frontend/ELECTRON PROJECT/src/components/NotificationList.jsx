import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Loader2, Trash2, X } from "lucide-react"; 
import useNotificationStore from "../store/useNotificationStore"; 
import { getInitialNotifications, getMoreNotifications, removeAllNotifications, removeSingleNotification } from "../api/notificationApi"; 
import getImageUrl from "../utils/getImageUrl";

const NOTIFICATION_LIMIT = 2;

function NotificationItem({ notif, onClick, onDelete }) {
  const imgSrc = getImageUrl(notif.image);
  return (
    <div
      onClick={onClick}
      className="menu-item !flex !items-center !justify-between !gap-3 !p-2 !h-auto w-full text-left cursor-pointer group"
    >
      <div className="flex items-center gap-3 overflow-hidden flex-1">
        <div 
          className="bg-gray-700/50 shrink-0 border border-white/10"
          style={{ width: "40px", height: "40px", minWidth: "40px", minHeight: "40px", borderRadius: "50%", overflow: "hidden" }}
        >
          <img src={imgSrc} alt={notif.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div className="flex flex-col text-sm leading-tight overflow-hidden">
          <span className="text-gray-300">
            <span className="font-bold text-white mr-1">{notif.name}</span>
            {notif.message}
          </span>
        </div>
      </div>

      <button
        className=" glass-button text-gray-500 hover:text-red-400 p-1 shrink-0 transition-colors opacity-70 group-hover:opacity-100"
        onClick={(e) => {
          e.stopPropagation();
          onDelete(notif.id);
        }}
      >
        <X size={20} color="currentColor" strokeWidth={2.5} />
      </button>
    </div>
  );
}

export default function NotificationList({ closeMenu }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const menuRef = useRef(null);
  const anchorRef = useRef(null);
  const [coords, setCoords] = useState({ top: -9999, left: -9999 });

  const notifications = useNotificationStore((s) => s.notifications);
  const setNotifications = useNotificationStore((s) => s.setNotifications);
  const appendNotifications = useNotificationStore((s) => s.appendNotifications);
  
  const initialTimeStamp = useNotificationStore((s) => s.initialTimeStamp);
  const resetForNewFetch = useNotificationStore((s) => s.resetForNewFetch);
  
  const hasMore = useNotificationStore((s) => s.hasMore);
  const setHasMore = useNotificationStore((s) => s.setHasMore);
  
  const clearAllFrontend = useNotificationStore((s) => s.clearAllNotifications);
  const removeNotificationFrontend = useNotificationStore((s) => s.removeNotification);
  const setBackendLastRead = useNotificationStore((s) => s.setLastRead);

  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    if (anchorRef.current) {
      const rect = anchorRef.current.parentElement.getBoundingClientRect();
      let leftPos = rect.left;
      if (rect.left + 300 > window.innerWidth) {
        leftPos = window.innerWidth - 320;
      }
      setCoords({ top: rect.bottom + 8, left: leftPos });
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        closeMenu();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [closeMenu]);

  // UNIVERZALNO I PAMETNO PARSIRANJE (I za Soket i za Bazu)
  const mapNotificationWithTranslation = (notif) => {
    let type = notif.notificationType;
    const rawMsg = (notif.message || "").trim();

    // AKO BAZA VRATI "album_release", ALI U PORUCI PIŠE "singl", AUTOMATSKI PREBACUJEMO U "single_release"
    if (type === "album_release" && (rawMsg.toLowerCase() === "singl" || rawMsg.toLowerCase() === "single")) {
      type = "single_release";
    }

    let actionText = "";
    if (type === "friend_request_accepted") {
      actionText = t(" prihvatio/la je tvoj zahtev za prijateljstvo");
    } else if (type === "new_follower") {
      actionText = t(" je počeo/la da te prati");
    } else if (type === "album_release") {
      actionText = t(" je objavio/la novi album");
    } else if (type === "single_release" || type === "single") {
      actionText = t(" je objavio/la novi singl");
    } else if (type === "comment_like") {
      actionText = t(" je lajkovao/la tvoj komentar");
    } else {
      actionText = t(": ");
    }

    // Odlučujemo šta prikazujemo u poruci
    let displayMessage = actionText;
    if (type === "album_release" || type === "single_release" || type === "single") {
      // Ako u message piše naziv albuma (ili singla npr. "123123"), prikaži ga u zagradi ili pod navodnicima
      if (rawMsg !== "" && rawMsg.toLowerCase() !== "singl" && rawMsg.toLowerCase() !== "single" && rawMsg !== "je objavio/la novi album" && rawMsg !== "je objavio/la novi singl") {
        displayMessage = `${actionText} "${rawMsg}"`;
      }
    } else if (rawMsg !== "" && !rawMsg.startsWith("je ") && !rawMsg.startsWith("prihvatio")) {
      // Za custom poruke ili bilo šta drugo što nije već ugrađena fraza
      displayMessage = `${actionText} ${rawMsg}`;
    }

    return { 
      id: notif.notificationsId || notif.id, 
      type: type, 
      refId: notif.entityId || notif.refId || null, 
      userId: notif.sourceUserId || notif.userId, 
      name: notif.sourceUserName || notif.name || "Korisnik", 
      image: notif.pictureLocation || notif.image || "", 
      message: displayMessage, 
      read: notif.isRead || notif.read || false, 
      timestamp: notif.createdAt || notif.timestamp || new Date().toISOString()
    };
  };

  // Učitavanje pri svakom otvaranju menija
  useEffect(() => {
    const fetchNotificationsOnOpen = async () => {
      setLoading(true);
      try {
        const freshStamp = Math.floor(Date.now());
        resetForNewFetch(freshStamp);
        
        const res = await getInitialNotifications(freshStamp);
        if (res.ok) {
          const data = await res.json();
          console.log("ovo je data", data);
          
          if (setBackendLastRead) {
            setBackendLastRead(data.lastRead);
          }
          
          const mapped = (data.notifications || []).map(mapNotificationWithTranslation);
          setNotifications(mapped); 
          
          setHasMore(mapped.length >= NOTIFICATION_LIMIT);
        }
      } catch (error) { 
        console.error("Greška pri svežem učitavanju notifikacija:", error); 
      } finally { 
        setLoading(false); 
      }
    };
    
    fetchNotificationsOnOpen();
  }, []);

  const handleLoadMore = async (e) => {
    if (e) e.stopPropagation();
    if (loadingMore || notifications.length === 0 || !hasMore) return;

    setLoadingMore(true);
    try {
      const last = notifications[notifications.length - 1];
      if (!last || !last.timestamp || !last.id) return;

      const stampToUse = initialTimeStamp || Math.floor(Date.now());

      const res = await getMoreNotifications(
        stampToUse, 
        last.timestamp, 
        last.id
      );
      
      if (res.ok) {
        const data = await res.json();
        
        if (setBackendLastRead) {
          setBackendLastRead(data.lastRead);
        }

        const newArray = (data.notifications || []).map(mapNotificationWithTranslation);
        
        appendNotifications(newArray);
        
        if (newArray.length < NOTIFICATION_LIMIT) {
          setHasMore(false);
        }
      }
    } catch(err) {
      console.error(err);
    } finally { 
      setLoadingMore(false); 
    }
  };

  const handleClearAll = async () => {
    if (notifications.length === 0) return;
    setClearing(true);
    try {
      const ids = notifications.map((n) => n.id);
      const res = await removeAllNotifications(ids);
      if (res.ok) {
        clearAllFrontend();
      }
    } catch (err) {
      console.error("Greška pri brisanju notifikacija", err);
    } finally {
      setClearing(false);
    }
  };

  const handleDeleteSingle = async (id) => {
    try {
      removeNotificationFrontend(id); 
      await removeSingleNotification(id);
    } catch (error) {
      console.error("Greška pri brisanju pojedinačne notifikacije:", error);
    }
  };

const handleNotificationClick = (notif) => {
  closeMenu();

  // Prihvata i bazu (userId, type, refId) i soket (sourceUserId, notificationType, entityId)
  const type = notif.type || notif.notificationType;
  
  // Ako je soket notifikacija ubačena direktno, ID korisnika može biti u notif.userId, notif.sourceUserId ili notif.user?.id
  const targetUserId = notif.userId || notif.sourceUserId || notif.user?.id;
  const targetRefId = notif.refId || notif.entityId;

  switch (type) {
    case "friend_request_accepted":
    case "new_follower": 
      if (targetUserId) {
        navigate(`/user/standard/${targetUserId}`);
      } else {
        console.warn("Nije pronadjen targetUserId za notifikaciju:", notif);
      }
      break;

    case "album_release": 
    case "single_release":
    case "single":
      if (targetRefId) {
        navigate(`/catalog/album/${targetRefId}`);
      } else if (targetUserId) {
        navigate(`/user/artist/${targetUserId}`);
      }
      break;

    case "comment_like": 
      if (targetRefId) {
        navigate(`/song/${targetRefId}`);
      } else if (targetUserId) {
        navigate(`/user/standard/${targetUserId}`);
      }
      break;

    case "custom":  
      if (targetUserId) {
        navigate(`/user/artist/${targetUserId}`);
      }
      break;

    default: 
      break;
  }
};

  return (
    <>
      <span ref={anchorRef} style={{ display: "none", position: "absolute" }}></span>
      
      {createPortal(
        <div
          ref={menuRef}
          className="universal-menu glass"
          style={{ position: "fixed", top: coords.top, left: coords.left, zIndex: 9999, minWidth: 320, padding: 8, display: "flex", flexDirection: "column" }}
        >
          <div className="flex justify-between items-center border-b border-gray-600/50 pb-2 mb-2 px-2">
            <h3 className="text-white font-semibold">{t("Notifikacije")}</h3>
            <div className="flex gap-3">
              {notifications.length > 0 && (
                <button 
                  onClick={handleClearAll} 
                  disabled={clearing}
                  className="glass-button text-red-400 hover:text-red-300 text-sm flex items-center gap-1 transition-colors disabled:opacity-50"
                  title={t("Očisti sve")}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1 custom-scrollbar" style={{ maxHeight: "50vh" }}>
            {loading ? (
              <div className="flex justify-center p-4"><Loader2 className="animate-spin text-gray-400" /></div>
            ) : notifications.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-4">{t("Nema novih notifikacija.")}</p>
            ) : (
              <>
                {notifications.map((notif, index) => (
                  <NotificationItem 
                    key={`${notif.id}-${index}`} 
                    notif={notif} 
                    onClick={() => handleNotificationClick(notif)} 
                    onDelete={handleDeleteSingle} 
                  />
                ))}
                
                {hasMore && (
                  <button 
                    onClick={handleLoadMore} 
                    disabled={loadingMore} 
                    className="glass-button w-full mt-2 py-2 text-center text-sm text-blue-400 hover:text-blue-300 hover:bg-white/5 rounded-md transition-colors flex items-center justify-center gap-2"
                  >
                    {loadingMore ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> {t("Učitavanje...")}</>
                    ) : (
                      <span>{t("Učitaj još")}</span>
                    )}
                  </button>
                )}
              </>
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}