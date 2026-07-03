import express from 'express'
const router = express.Router()
import * as commentController from '../Controllers/commentController.js'
import checkIfStandardUser from '../Middleware/checkIfStandardUser.js'
import authorization from '../Middleware/authorization.js'

router.use(authorization)


router.post('/post/:songId', checkIfStandardUser, commentController.postComment)

router.patch('/like/:commentId/song/:songId', checkIfStandardUser, commentController.likeComment)

// router.patch('/unlike/:commentId', checkIfStandardUser, commentController.unlikeComment)

//query parametar al ces sortiras prema likes ili newest i dobijas prvih 10
router.get('/list/:songId', commentController.initialListOfComments)

router.put('/list/more/:songId', commentController.showMoreComments)

router.delete('/delete/:commentId/song/:songId', checkIfStandardUser,  commentController.deleteComment)


export default router







