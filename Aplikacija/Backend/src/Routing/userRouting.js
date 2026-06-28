import express from 'express'
const router = express.Router()
import authorization from '../Middleware/authorization.js'
import * as userControllers from '../Controllers/userController.js'
import uploadPicture from '../Middleware/uploadPicture.js'
import checkIfSamePassword from '../Services/checkIfSamePassword.js'
import checkIfNameAllowed from '../Middleware/checkForName.js'
import checkUserType from '../Middleware/checkTypeOfUser.js'



router.post('/create',checkIfNameAllowed, checkUserType, userControllers.createUser)

router.put('/login',userControllers.getUser)

router.put('/change/name',authorization, checkIfNameAllowed, userControllers.updateName)

router.put('/change/picture',authorization, uploadPicture, userControllers.updatePicture)

router.put('/change/password',authorization,checkIfSamePassword,userControllers.updatePassword)

router.post('/liked/song/:songId', authorization, checkUserType, userControllers.userLikedSong)

router.delete('/liked/delete/:songId', authorization, checkUserType, userControllers.removeLikedSong)

router.get('/liked/check/:songId', authorization, checkUserType, userControllers.checkIfLikedSong)

router.get('/liked/all', authorization, checkUserType, userControllers.getAllLikedSongs)
// router.delete('/delete',authorization,userControllers.deleteUser)


router.post('/page/songs/:songId', authorization, checkUserType, userControllers.postSongToPage)

router.get('/page/:userId', authorization, userControllers.getUserPage)



export default router  