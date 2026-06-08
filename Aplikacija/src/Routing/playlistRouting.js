import authorization from '../Middleware/authorization.js'
import * as playlistController from '../Controllers/playlistController.js'
import { playlistExists } from '../Middleware/playlistExists.js'
import express from 'express'
const router = express.Router()

//TO DO: za playlists

// da dobijes sve svoje playliste 
//da dobijes necije druge playliste
//kada oce user da kopira neciju playlistu i da je on ima sad


router.post('/create',authorization,playlistController.createEmptyPlaylist)
router.put('/update/:id',authorization,playlistExists,playlistController.updatePlaylist)
router.get('/mine',authorization,playlistController.getAllPlaylistsMe)


// router.put('/:playlistId/song/:songId',authorization,playlistExists,playlistController.addSongToPlaylist)


// router.get('/',authorization,playlistController.getAllPlaylists)





export default router