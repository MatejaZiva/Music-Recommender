import express from 'express'
const router = express.Router()
import * as followController from '../Controllers/followController.js'
import authorization from '../Middleware/authorization.js'


router.use(authorization)

router.get('/all', followController.getFollowers)

router.post('/artist/:artistId', followController.insertNewFollower)

router.delete('/unfollow/:artistId', followController.unfollowArtist)

export default router