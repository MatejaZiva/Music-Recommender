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


router.get('/temp/:songId',authorization, songController.makeTempURL)
router.get('/play', songController.sendSongToClient)

router.get('/card/:songId', authorization, songController.getSongCard)



//vote for song
router.post('/similar/:sourceSongId/insert/:recommendSongId', authorization, checkIfStandardUser, songController.insertSimilarSong)

router.put('/similar/:sourceSongId/vote/:recommendSongId/:voteType', authorization, checkIfStandardUser, songController.voteForSimilarity)

router.get('/similar/search', authorization, checkIfStandardUser, songController.searchForSimilarSongs)

router.get('/similar/:songId', authorization, checkIfStandardUser, songController.getSimilarSongsList)

// router.get('/similar/list/:songId', authorization, songController.getListOfSimilarSongs)




export default router