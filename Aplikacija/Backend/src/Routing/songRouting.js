import express from 'express'
const router = express.Router()
import uploadSongFunction from '../Middleware/uploadSongs.js'
import authorization from '../Middleware/authorization.js'
import checkIfArtist from '../Middleware/checkIfArtist.js'
import * as songController from '../Controllers/songController.js'
import makeDir from '../Middleware/makeDir.js'
import checkIfAlbumExists from '../Middleware/checkIfAlbumExists.js'
import checkIfStandardUser from '../Middleware/checkIfStandardUser.js'


//published
router.post('/upload/:albumId',authorization, checkIfArtist, checkIfAlbumExists, makeDir, uploadSongFunction, songController.insertSongIntoDatabase)


//da ne bude admin
// router.post('liked/:songId',authorization,checkIfSongExists)

router.get('/temp/:songId',authorization, songController.makeTempURL)
router.get('/play', songController.sendSongToClient)

router.get('/card/:songId', authorization, songController.getSongCard)


//get list of similar songs
// router.get


//vote for song
router.post('/similar/:sourceSongId/insert/:recommendSongId', authorization, checkIfStandardUser, songController.insertSimilarSong)

router.put('/similar/:sourceSongId/vote/:reccommendSongId/:voteType', authorization, checkIfStandardUser, songController.voteForSimilarity)

router.get('/similar/:songId', authorization, checkIfStandardUser, songController.getSimilarSongsList)
// router.get('/similar/list/:songId', authorization, songController.getListOfSimilarSongs)




export default router