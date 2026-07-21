import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Buffer } from "buffer";
import { HashRouter, Routes, Route, useNavigate, useLocation } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import PlayerPage from "./pages/PlayerPage";
import UploadPage from "./pages/UploadPage";
import PlaylistPage from "./pages/PlaylistPage";
import AlbumPage from "./pages/AlbumPage";
import CatalogPage from "./pages/CatalogPage";
import SearchPage from "./pages/SearchPage";
import AuthLayout from "./layouts/AuthLayout";
import AppLayout from "./layouts/AppLayout";
import UserPage from "./pages/UserPage";
import SongPage from "./pages/SongPage";
import FriendsPage from "./pages/FriendsPage";
import { registerSocketListeners } from "./services/socketService";
import UserTest from "./api-tests/userTest";
import LikedAlbumsPage from "./pages/LikedAlbumsPage";
import Message from "./components/main_components/Message";
import CreateAdminPage from "./pages/CreateAdminPage"
import i18n from "./i18n";
import SendNotificationPage from "./pages/SendNotificationPage";
import  useStore  from "./store/store";
import RouteTracker from "./components/RouteTracker";
import NotFoundPage from "./pages/NotFoundPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ChangePasswordPage from "./pages/ChangePassowrdPage";





window.Buffer = Buffer;
const AuthRedirectHandler = () => {
const navigate = useNavigate();

const user = useStore((s) => s.user);

useEffect(() => {
  const publicRoutees = ["/", "/register"];
  if (!user && !publicRoutees.includes(location.pathname)) {
    navigate("/");
  }
}, [user, navigate, location.pathname]);
return null;
};

const AppWrapper = ({ children }) => {
  const [langLoaded, setLangLoaded] = useState(false);



  useEffect(() => {
    const initLang = async () => {
      try {
        if (window.electronAPI && window.electronAPI.getLanguage) {
          const savedLang = await window.electronAPI.getLanguage();
          await i18n.changeLanguage(savedLang);
        }
      } catch (error) {
        console.error("Greška pri povlačenju jezika:", error);
      } finally {
        setLangLoaded(true);
      }
    };

    initLang();
  }, []);

  if (!langLoaded) {
    return null; 
  }

  return children;
};


const container = document.getElementById("root");
const root = createRoot(container);

root.render(
  <HashRouter>
    <style>
      {`@import url('https://fonts.googleapis.com/css2?family=Geist:ital,wght@0,100..900;1,100..900&display=swap');`}
    </style>
    <AuthRedirectHandler />
    <Message />
    
    <AppWrapper>
      <RouteTracker/>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path="/" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        <Route element={<AppLayout />}>
          <Route path="/player" element={<PlayerPage />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/playlist/:id" element={<PlaylistPage />} />
          <Route path="/liked-albums" element={<LikedAlbumsPage />} />
          <Route path="/create-admin" element={<CreateAdminPage />} />

          {/* <Route path="/likedAlbums/:id" element={<LikedSongs/>}/> */}
          <Route path="/catalog/:type/:id?/:ownerId?" element={<CatalogPage />} />
          <Route path="/friends" element={<FriendsPage />} />

          <Route path="/user/:type/:id" element={<UserPage />} />
          <Route path="/albums" element={<AlbumPage />} />
          <Route path="/send-notification" element={<SendNotificationPage />} />
          {/* <Route path="/catalog/:id" element={<CatalogPage/>}/> */}
          <Route path="/search" element={<SearchPage />} />
          <Route path="/song/:songId" element={<SongPage />} />
          <Route path="/playlists" element={<PlaylistPage />} />
          <Route path="/dev/user-test" element={<UserTest />} />
          <Route path="/change-password" element={<ChangePasswordPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </AppWrapper>
  </HashRouter>
);