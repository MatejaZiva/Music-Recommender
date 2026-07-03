import { createRoot } from 'react-dom/client';
import { Buffer } from 'buffer'
import { HashRouter, Routes, Route } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PlayerPage from './pages/PlayerPage';
import UploadPage from './pages/UploadPage';
import PlaylistPage from './pages/PlaylistPage';
import AlbumPage from './pages/AlbumPage';
import CatalogPage from './pages/CatalogPage';
import SearchPage from './pages/SearchPage';
import AuthLayout from './layouts/AuthLayout';
import AppLayout from './layouts/AppLayout';
import UserPage from './pages/UserPage';
import SongPage from './pages/SongPage';
import FriendsPage from './pages/FriendsPage'
import { registerSocketListeners } from './services/socketService';
import UserTest from './api-tests/userTest';
import LikedAlbumsPage from './pages/LikedAlbumsPage';

window.Buffer = Buffer;




const container = document.getElementById("root");
const root = createRoot(container);
console.log("aloooooo cookie: " + document.cookie);
root.render(
    
    <HashRouter>
        <style>
@import url('https://fonts.googleapis.com/css2?family=Geist:ital,wght@0,100..900;1,100..900&display=swap');
</style>
        <Routes>

            <Route element={<AuthLayout />}>
                <Route path="/" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
            </Route>

            <Route element={<AppLayout />}>          
                <Route path="/player" element={<PlayerPage/>}/>
                <Route path="/upload" element={<UploadPage/>}/>
                <Route path="/playlist/:id" element={<PlaylistPage/>}/>
                <Route path="/liked-albums" element={<LikedAlbumsPage/>}/>
                {/* <Route path="/likedAlbums/:id" element={<LikedSongs/>}/> */}
                <Route path="/catalog/:type/:id?/:ownerId?" element={<CatalogPage/>}/>
                <Route path="/friends" element={<FriendsPage/>}/>

                <Route path="/user/:type/:id" element={<UserPage/>}/>
                <Route path="/albums" element={<AlbumPage/>}/> 
                {/* <Route path="/catalog/:id" element={<CatalogPage/>}/> */}
                <Route path="/search" element={<SearchPage/>}/>
                <Route path="/song/:songId" element={<SongPage/>}/>
                <Route path="/playlists" element={<PlaylistPage/>}/>
                <Route path="/dev/user-test" element={<UserTest />} />
            
            </Route> 
        </Routes>
    </HashRouter>

);