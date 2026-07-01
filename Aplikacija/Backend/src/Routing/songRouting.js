import express from 'express'
const router = express.Router()
import uploadSongFunction from '../Middleware/uploadSongs.js'
import authorization from '../Middleware/authorization.js'
import checkIfArtist from '../Middleware/checkIfArtist.js'
import * as songController from '../Controllers/songController.js'
import makeDir from '../Middleware/makeDir.js'
import checkIfAlbumExists from '../Middleware/checkIfAlbumExists.js'



//published
router.post('/upload/:albumId',authorization, checkIfArtist, checkIfAlbumExists, makeDir, uploadSongFunction, songController.insertSongIntoDatabase)


//da ne bude admin
// router.post('liked/:songId',authorization,checkIfSongExists)

router.get('/temp/:songId',authorization, songController.makeTempURL)
router.get('/play', songController.sendSongToClient)

router.get('/card/:songId', authorization, songController.getSongCard)

// router.patch('/view/:songId', authorization, songController.addViewToSong)

export default router