import authorization from '../Middleware/authorization.js'
import * as playlistController from '../Controllers/playlistController.js'
import playlistExists from '../Middleware/playlistExists.js'
import checkForName from '../Middleware/checkForName.js'
import checkForSong from '../Middleware/checkIfSongExists.js'
import uploadPicture from '../Middleware/uploadPicture.js'
import checkForNameUpdate from '../Middleware/checkForNameUpdate.js'
import checkIfVisible from '../Middleware/checkIfVisible.js'
import express from 'express'
import createEmptyPictureRow from '../Middleware/insertPictureInDatabase.js'
import checkIfStandardUser from '../Middleware/checkIfStandardUser.js'
const router = express.Router()



//create playlist //zamenio sam prvo checkForName pa onda uploadPicture
router.post('/create',authorization, checkIfStandardUser, createEmptyPictureRow, uploadPicture, checkForName, playlistController.createEmptyPlaylist)

//change name or visibility
router.patch('/update/:playlistId',authorization, checkIfStandardUser, checkForNameUpdate, playlistExists, playlistController.updatePlaylist)

//change picture
router.patch('/update/photo/:playlistId',authorization, checkIfStandardUser, playlistExists, createEmptyPictureRow, uploadPicture, playlistController.updatePictureOnPlaylist)

//get playlist thats yours or someone elses
router.get('/all/:userId', authorization, playlistController.getAllPlaylists)

//insert a song into playlist
router.put('/:playlistId/song/:songId', authorization, checkIfStandardUser, playlistExists, checkForSong, playlistController.addSongToPlaylist)

//copy some users playlist 
router.get('/copy/:playlistId/user/:userId', authorization, checkIfStandardUser, checkIfVisible, playlistController.copyPlaylist)

//get content of playlist
router.get('/contents/:playlistId/user/:userId', authorization, checkIfVisible, playlistController.getContentsOfPlaylist)

//change order of songs in playlist
router.post('/order/:playlistId', authorization, checkIfStandardUser, playlistExists, playlistController.changeOrderOfSongs)

//remove a song from playlist
router.delete('/:playlistId/song/:songId', authorization, checkIfStandardUser, playlistExists, playlistController.RemoveSongFromPlaylist)

//delete playlist
router.delete('/:playlistId', authorization, playlistExists, checkIfStandardUser, playlistController.deletePlaylist)


export default router