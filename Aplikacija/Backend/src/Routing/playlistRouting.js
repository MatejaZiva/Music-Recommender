import authorization from '../Middleware/authorization.js'
import * as playlistController from '../Controllers/playlistController.js'
import playlistExists from '../Middleware/playlistExists.js'
import checkForName from '../Middleware/checkForName.js'
import checkForSong from '../Middleware/checkIfSongExists.js'
import uploadPicture from '../Middleware/uploadPicture.js'
import checkForNameUpdate from '../Middleware/checkForNameUpdate.js'
import checkIfVisible from '../Middleware/checkIfVisible.js'
import checkIfUserIdSame from '../Middleware/checkIfUserIdSame.js'
import express from 'express'
import createEmptyPictureRow from '../Middleware/insertPictureInDatabase.js'
const router = express.Router()



//create playlist
router.post('/create',authorization, createEmptyPictureRow, uploadPicture, checkForName, playlistController.createEmptyPlaylist)


//change name or visibility
router.patch('/update/:playlistId',authorization, checkForNameUpdate, playlistExists, playlistController.updatePlaylist)

//change picture
router.patch('/update/photo/:playlistId',authorization, createEmptyPictureRow, uploadPicture, playlistController.updatePictureOnPlaylist)

// router.get('/mine',authorization,playlistController.getAllPlaylistsMe)



//get playlist thats yours or someone elses
router.get('/all/:userId', authorization, playlistController.getAllPlaylists)

//insert a song into playlist
router.put('/:playlistId/song/:songId', authorization, playlistExists, checkForSong, playlistController.addSongToPlaylist)


//copy some users playlist 
router.get('/copy/:playlistId/user/:userId', authorization, checkIfUserIdSame, checkIfVisible, playlistController.copyPlaylist)


// da se brise content iz playliste i na kraju da se brise sama plejlista

//get content of playlist
router.get('/contents/:playlistId', authorization, playlistExists, checkIfVisible, playlistController.getContentsOfPlaylist)

//pogledaj za checkIfVisible jer kao ako uzimas content ti treba sve svoje dobijas i ako je private

//remove a song from playlist
// router.delete()

//delete playlist
//router.delete()





export default router