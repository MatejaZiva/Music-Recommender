import express from 'express'
const router = express.Router()
import * as friendController from '../Controllers/friendController.js'
import authorization from '../Middleware/authorization.js'
import checkIfStandardUser from '../Middleware/checkIfStandardUser.js'
import checkIfBannedOrRemoved from '../Middleware/checkIfBannedOrRemoved.js'

router.use(authorization)
router.use(checkIfBannedOrRemoved)
router.use(checkIfStandardUser)

//send request
router.post('/request/:destUserId', friendController.sendFriendRequest)

//accept request
router.patch('/request/accept/:sourceUserId', friendController.acceptFriendRequest)

//cancel/decline request
router.delete('/request/answer/:userId/:decline', friendController.requestAnswer)

//unfriend 
router.delete('/unfriend/:userId', friendController.unfriendFriend)


router.get('/list', friendController.getListAllFriends)


router.get('/request/list', friendController.getListAllFriendRequests)

//common friends?  necemo ;c
export default router