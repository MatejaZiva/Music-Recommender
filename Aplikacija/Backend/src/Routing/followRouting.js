import express from 'express'
const router = express.Router()
import * as followController from '../Controllers/followController.js'
import authorization from '../Middleware/authorization.js'
import checkIfStandardUser from '../Middleware/checkIfStandardUser.js'

router.use(authorization)

//pogledaj mozda mora se menja ovo za getFollowers isk
// router.get('/all', followController.getFollowers)


router.post('/artist/:artistId', checkIfStandardUser, followController.insertNewFollower)

router.delete('/unfollow/:artistId', checkIfStandardUser, followController.unfollowArtist)

export default router