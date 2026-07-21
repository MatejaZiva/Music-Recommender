import Sidebar from "../components/main_components/Sidebar";
import Playback from "../components/main_components/Playback";
import Search from "../components/main_components/Search";
import Queue from "../components/main_components/Queue";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useEffect } from "react";
import useStore from "../store/store";
import useFriendStore from "../store/usefriendStore"; 
import useNotificationStore from "../store/useNotificationStore"; 
import "../styles/index.css";
import CoverContainer from "../components/main_components/CoverConteiner";
import BackButton from "../components/main_components/BackButton";
import socket from "../socket/socket";
import { registerSocketListeners, unregisterSocketListeners } from "../services/socketService";
import { connectSocket, disconnectSocket } from "../services/socketConnectionService";
import { getFriendRequests } from "../api/friendApi";
import { getNotificationsCount } from "../api/notificationApi"; 
import useMessageStore from "../store/messageStore";

export default function AppLayout() {
  const showMessage = useMessageStore((s) => s.showMessage);
  const isAuthenticated = useStore((s) => s.isAuthenticated);
  const location = useLocation();
  const setCurrentRoute = useStore((s) => s.setCurrentRoute);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      disconnectSocket();
      unregisterSocketListeners();
      useNotificationStore.getState().clearAllNotifications();
      return;
    }

    async function init() {
      try {
        const res = await getFriendRequests();
        if (res.ok) {
          const requests = await res.json();
          useFriendStore.getState().setFriendRequests(requests);
        } else {
          console.warn("Nije moguće dohvatiti prijatelje, preskačem...");
        }
      } catch (err) {
        console.error("Greška pri dohvatanju prijatelja:", err);
      }

 try {
        const resCount = await getNotificationsCount();
        if (resCount.ok) {
          const dataCount = await resCount.json();
          console.log("broj notifikacija je", dataCount);
          
          let count = 0;
          if (Array.isArray(dataCount) && dataCount.length > 0) {
            count = dataCount[0].notificationCount || 0;
          } else if (dataCount && typeof dataCount === "object") {
            count = dataCount.notificationCount || 0;
          } else if (typeof dataCount === "number") {
            count = dataCount;
          }

          useNotificationStore.getState().setUnreadCount(count);
        }
      } catch (err) {
        console.error("Greška pri dohvatanju broja notifikacija:", err);
      }

      try {
        connectSocket();
        registerSocketListeners();
        console.log("Socketi uspešno inicijalizovani.");
      } catch (err) {
        console.error("Greška pri inicijalizaciji socketa:", err);
      }
    }

    init();

    return () => {
      disconnectSocket();
      unregisterSocketListeners();
    };
  }, [isAuthenticated]);

  useEffect(() => {
    setCurrentRoute(location.pathname);
  }, [location.pathname, setCurrentRoute]);

  useEffect(() => {
    const handleBanned = async () => {
      try {
        await useStore.getState().logout();
      } catch (err) {
        console.error("Greška pri automatskom logout-u nakon bana:", err);
      }
      showMessage("Vaš nalog je banovan od strane administratora!", "error");
      navigate("/");
    };

    socket.on("banned", handleBanned);
    return () => {
      socket.off("banned", handleBanned);
    };
  }, [navigate]);

  return (
    <div className="app-layout">
      <Sidebar />
      <Search />
      <Queue />
      <CoverContainer />
      <BackButton /> 
      
      <div className="main-content">
        <Outlet />
      </div>

      <Playback />
    </div>
  );
}