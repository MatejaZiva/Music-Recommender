import authorization from '../Middleware/authorization.js'
import * as playlistController from '../Controllers/playlistController.js'
import { playlistExists } from '../Middleware/playlistExists.js'
import checkForName from '../Middleware/checkForName.js'
import checkForSong from '../Middleware/checkIfSongExists.js'
import uploadPicture from '../Middleware/uploadPicture.js'
import express from 'express'
import createEmptyPictureRow from '../Middleware/insertPictureInDatabase.js'
const router = express.Router()




router.post('/create',authorization, createEmptyPictureRow, uploadPicture, checkForName, playlistController.createEmptyPlaylist)




//mora se sredi provera za dal je validno ime i da li postoji ta slika iliti da se uradi upload slike
router.put('/update/:playlistId',authorization, playlistExists, playlistController.updatePlaylist)


// router.get('/mine',authorization,playlistController.getAllPlaylistsMe)



//ako dodamo friends da promenim logiku ako je ovaj user friend sa userId
router.get('/all/:userId',authorization ,playlistController.getAllPlaylistsOther)


router.put('/:playlistId/song/:songId',authorization, playlistExists, checkForSong, playlistController.addSongToPlaylist)

router.get('/copy/:playlistId/user/:userId',authorization, playlistController.copyPlaylist)


//get metoda za contents of playlist










// router.get('/:playlistId',authorization ,playlistController.getSingularPlaylist)
// router.put('/:playlistId/song/:songId',authorization,playlistExists,playlistController.addSongToPlaylist)


// router.get('/',authorization,playlistController.getAllPlaylists)
export default router