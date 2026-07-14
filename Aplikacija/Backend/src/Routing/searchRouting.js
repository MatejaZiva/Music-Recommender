import express from 'express'
import authorization from '../Middleware/authorization.js'
const router = express.Router()
import * as searchController from '../Controllers/searchController.js'
import queryCheck from '../Middleware/minSearchLength.js'
import checkIfBannedOrRemoved from '../Middleware/checkIfBannedOrRemoved.js'

//moze se desi da ne dobijem sve rezultate, ali aki ce da napravi set i tako nece barem duplikati biti :)
router.use(authorization)
router.use(checkIfBannedOrRemoved,)


router.get('/global', queryCheck, searchController.globalSearch)

//izbacio sam :prevPopularity jer to ne postoji za user
router.get('/more/users/:prevRank/:prevId', queryCheck, searchController.showMoreStandardUsers)

//dodato za artists hopefully ce radi ;)
router.get('/more/artists/:prevRank/:prevFollowersCount/:prevId', queryCheck, searchController.showMoreArtists)

router.get('/more/playlists/:prevRank/:prevPopularity/:prevId', queryCheck, searchController.showMorePlaylists)

router.get('/more/albums/:prevRank/:prevPopularity/:prevId', queryCheck, searchController.showMoreAlbums)

router.get('/more/songs/:prevRank/:prevPopularity/:prevId', queryCheck, searchController.showMoreSongs)

router.get('/tag', searchController.getTaggedUser)

export default router

