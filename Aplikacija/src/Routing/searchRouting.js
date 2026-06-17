import express from 'express'
import authorization from '../Middleware/authorization.js'
const router = express.Router()
import * as searchController from '../Controllers/searchController.js'
import queryCheck from '../Middleware/minSearchLength.js'


router.get('/global',authorization, queryCheck, searchController.globalSearch)

router.get('more/users/:prevId/:prevName',authorization, queryCheck, searchController.showMoreUsers)

router.get('more/playlists/:prevId/:prevName',authorization, queryCheck, searchController.showMorePlaylists)

router.get('more/albums/:prevId/:prevName',authorization, queryCheck, searchController.showMoreAlbums)

router.get('more/songs/:prevId/:prevName',authorization, queryCheck, searchController.showMoreSongs)


export default router

