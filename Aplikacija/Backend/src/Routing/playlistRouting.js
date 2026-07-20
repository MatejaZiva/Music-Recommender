import express from 'express'
const router = express.Router()
import authorization from '../Middleware/authorization.js'
import * as playlistController from '../Controllers/playlistController.js'
import playlistExists from '../Middleware/playlistExists.js'
import checkForName from '../Middleware/checkForName.js'
import checkForSong from '../Middleware/checkIfSongExists.js'
import uploadPicture from '../Middleware/uploadPicture.js'
import checkForNameUpdate from '../Middleware/checkForNameUpdate.js'
import checkIfVisible from '../Middleware/checkIfVisible.js'
import createEmptyPictureRow from '../Middleware/insertPictureInDatabase.js'
import checkIfStandardUser from '../Middleware/checkIfStandardUser.js'
import checkIfBannedOrRemoved from '../Middleware/checkIfBannedOrRemoved.js'




router.use(authorization)
router.use(checkIfBannedOrRemoved)
//create playlist //zamenio sam prvo checkForName pa onda uploadPicture
router.post('/create', checkIfStandardUser, createEmptyPictureRow, uploadPicture, checkForName, playlistController.createEmptyPlaylist)

//change name or visibility
router.patch('/update/:playlistId', checkIfStandardUser, checkForNameUpdate, playlistExists, playlistController.updatePlaylist)

//change picture
router.patch('/update/photo/:playlistId', checkIfStandardUser, playlistExists, createEmptyPictureRow, uploadPicture, playlistController.updatePictureOnPlaylist)

//get playlist thats yours or someone elses
router.get('/all/:userId', playlistController.getAllPlaylists)

//insert a song into playlist
router.put('/:playlistId/song/:songId', checkIfStandardUser, playlistExists, checkForSong, playlistController.addSongToPlaylist)

//copy some users playlist //proveri
router.get('/copy/:playlistId/user/:userId', checkIfStandardUser, checkIfVisible, playlistController.copyPlaylist)

//get content of playlist
router.get('/contents/:playlistId/user/:userId', checkIfVisible, playlistController.getContentsOfPlaylist)

//change order of songs in playlist
router.patch('/order/:playlistId', checkIfStandardUser, playlistExists, playlistController.changeOrderOfSongs)

//remove a song from playlist
router.delete('/:playlistId/songs', checkIfStandardUser, playlistExists, playlistController.RemoveSongsFromPlaylist)

//delete playlist //proveri
router.delete('/:playlistId', playlistExists, checkIfStandardUser, playlistController.deletePlaylist)


export default router