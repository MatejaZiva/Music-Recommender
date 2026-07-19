import express from 'express'
const router = express.Router()
import uploadSongFunction from '../Middleware/uploadSongs.js'
import authorization from '../Middleware/authorization.js'
import checkIfArtist from '../Middleware/checkIfArtist.js'
import * as songController from '../Controllers/songController.js'
import makeDir from '../Middleware/makeDir.js'
import checkIfAlbumExists from '../Middleware/checkIfAlbumExists.js'
import checkIfStandardUser from '../Middleware/checkIfStandardUser.js'
import checkIfBannedOrRemoved from '../Middleware/checkIfBannedOrRemoved.js'

//published
//TREBALO bi ime pesama da proverim da nemaju neki znam koji ne dozvoljavam
router.post('/upload/:albumId',authorization, checkIfBannedOrRemoved, checkIfArtist, checkIfAlbumExists, makeDir, uploadSongFunction, songController.insertSongIntoDatabase)


router.get('/temp/:songId',authorization, checkIfBannedOrRemoved, songController.makeTempURL)
router.get('/play', songController.sendSongToClient)

router.get('/card/:songId', authorization, checkIfBannedOrRemoved, songController.getSongCard)



//vote for song
router.post('/similar/:sourceSongId/insert/:recommendSongId', authorization, checkIfBannedOrRemoved, checkIfStandardUser, songController.insertSimilarSong)

router.put('/similar/:sourceSongId/vote/:recommendSongId/:voteType', authorization, checkIfBannedOrRemoved, checkIfStandardUser, songController.voteForSimilarity)

router.get('/similar/search', authorization, checkIfBannedOrRemoved, checkIfStandardUser, songController.searchForSimilarSongs)

router.get('/similar/:songId', authorization, checkIfBannedOrRemoved, checkIfStandardUser, songController.getSimilarSongsList)
//reko bi da moze svako gleda slicne pesme ALI SAMO STANDRAD MOZE GLASA

router.get('/similar/search/more/:prevNameRank/:prevPopularity/:prevId', authorization, checkIfBannedOrRemoved, checkIfStandardUser, songController.searchForMoreSimilarSongs)


export default router