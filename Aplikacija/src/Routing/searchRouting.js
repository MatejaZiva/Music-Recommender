import express from 'express'
import authorization from '../Middleware/authorization.js'
const router = express.Router()
import * as searchController from '../Controllers/searchController.js'
import queryCheck from '../Middleware/minSearchLength.js'


router.get('/global',authorization, queryCheck, searchController.globalSearch)

router.get('/more/users/:prevRank/:prevPopularity/:prevId',authorization, queryCheck, searchController.showMoreUsers)

router.get('/more/playlists/:prevRank/:prevPopularity/:prevId',authorization, queryCheck, searchController.showMorePlaylists)

router.get('/more/albums/:prevRank/:prevPopularity/:prevId',authorization, queryCheck, searchController.showMoreAlbums)

router.get('/more/songs/:prevRank/:prevPopularity/:prevId',authorization, queryCheck, searchController.showMoreSongs)

router.get('/tag',authorization, searchController.getTaggedUser)

export default router

