import express from 'express'
import authorization from '../Middleware/authorization.js'
const router = express.Router()
import * as searchController from '../Controllers/searchController.js'
import queryCheck from '../Middleware/minSearchLength.js'

//moze se desi da ne dobijem sve rezultate, ali aki ce da napravi set i tako nece barem duplikati biti :)

router.get('/global',authorization, queryCheck, searchController.globalSearch)

//izbacio sam :prevPopularity jer to ne postoji za user
router.get('/more/users/:prevRank/:prevId',authorization, queryCheck, searchController.showMoreStandardUsers)

//dodato za artists hopefully ce radi ;)
router.get('/more/artists/:prevRank/:prevFollowersCount/:prevId',authorization, queryCheck, searchController.showMoreArtists)

router.get('/more/playlists/:prevRank/:prevPopularity/:prevId',authorization, queryCheck, searchController.showMorePlaylists)

router.get('/more/albums/:prevRank/:prevPopularity/:prevId',authorization, queryCheck, searchController.showMoreAlbums)

router.get('/more/songs/:prevRank/:prevPopularity/:prevId',authorization, queryCheck, searchController.showMoreSongs)

router.get('/tag',authorization, searchController.getTaggedUser)

export default router

