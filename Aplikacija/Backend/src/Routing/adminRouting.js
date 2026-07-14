import express from 'express'
const router = express.Router()
import * as adminController from '../Controllers/adminController.js'
import checkIfAdmin from '../Middleware/checkIfAdmin.js'
import authorization from '../Middleware/authorization.js'

router.use(authorization)
router.use(checkIfAdmin)

//napravi admina
router.post('/create', adminController.createAdmin)

//banuj korisnika/artiste
router.patch('/ban/:userId', adminController.banUser)

//delete comment
router.delete('/comment/:commentId', adminController.deleteComment)

//delete album
router.delete('/album/:albumId', adminController.deleteAlbum)

//delete playlist
router.delete('/playlist/:playlistId', adminController.deletePlaylist)

//delete user
router.delete('/user/:userId', adminController.deleteUser)


export default router