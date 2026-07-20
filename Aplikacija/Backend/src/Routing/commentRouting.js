import express from 'express'
const router = express.Router()
import * as commentController from '../Controllers/commentController.js'
import authorization from '../Middleware/authorization.js'
import checkUserType from '../Middleware/checkTypeOfUser.js'
import checkIfBannedOrRemoved from '../Middleware/checkIfBannedOrRemoved.js'

router.use(authorization)
router.use(checkIfBannedOrRemoved)

router.post('/post/:songId', checkUserType, commentController.postComment)

router.patch('/like/:commentId/song/:songId', checkUserType, commentController.likeComment)

// router.patch('/unlike/:commentId', checkIfStandardUser, commentController.unlikeComment)

//query parametar al ces sortiras prema likes ili newest i dobijas prvih 10
router.get('/list/:songId', commentController.initialListOfComments)

router.put('/list/more/:songId', commentController.showMoreComments)
//proveri
router.delete('/delete/:commentId/song/:songId', checkUserType,  commentController.deleteComment)


export default router







