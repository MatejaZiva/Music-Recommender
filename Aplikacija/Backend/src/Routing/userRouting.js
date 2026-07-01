import express from 'express'
const router = express.Router()
import authorization from '../Middleware/authorization.js'
import * as userControllers from '../Controllers/userController.js'
import uploadPicture from '../Middleware/uploadPicture.js'
import checkIfSamePassword from '../Services/checkIfSamePassword.js'
import checkIfNameAllowed from '../Middleware/checkForName.js'
import checkUserType from '../Middleware/checkTypeOfUser.js'
import checkIfStandardUser from '../Middleware/checkIfStandardUser.js'


router.post('/create',checkIfNameAllowed, checkUserType, userControllers.createUser)

router.put('/login',userControllers.getUser)

router.put('/change/name',authorization, checkIfNameAllowed, userControllers.updateName)

router.put('/change/picture',authorization, uploadPicture, userControllers.updatePicture)

router.put('/change/password',authorization, checkIfSamePassword, userControllers.updatePassword)

router.post('/change/description', authorization, userControllers.updateDescription)

router.post('/liked/song/:songId', authorization, checkIfStandardUser, userControllers.userLikedSong)

//promenio
router.delete('/liked/song/delete/:songId', authorization, checkIfStandardUser, userControllers.removeLikedSong)
//promenio
// router.get('/liked/song/check/:songId', authorization, checkIfStandardUser, userControllers.checkIfLikedSong)
//promenio
router.get('/liked/song/all', authorization, checkIfStandardUser, userControllers.getAllLikedSongs)

// router.delete('/delete',authorization,userControllers.deleteUser)


router.post('/page/songs/:songId', authorization, checkIfStandardUser, userControllers.postSongToPage)

router.post('/page/albums/:albumId', authorization, checkIfStandardUser, userControllers.postAlbumToPage)

router.delete('/page/songs/:songId', authorization, checkIfStandardUser, userControllers.removeSongFromPage)

router.delete('/page/albums/:albumId', authorization, checkIfStandardUser, userControllers.removeAlbumfromPage)
//mozda zadam da aki mi posalje order sam a ne da ja pusham i tako kroisnik moze unosi kako oce i laganica???


//nzm dal treba pazim kog tipa je user tipa kad gledas userPage a ti si artist ili admin,
router.get('/page/:userId', authorization, userControllers.getUserPage)



router.post('/liked/album/:songId', authorization, checkIfStandardUser, userControllers.userLikedAlbum)

router.delete('/liked/album/delete/:songId', authorization, checkIfStandardUser, userControllers.removeLikedAlbum)

// router.get('/liked/album/check/:songId', authorization, checkIfStandardUser, userControllers.checkIfLikedAlbum)

router.get('/liked/album/all', authorization, checkIfStandardUser, userControllers.getAllLikedAlbum)



export default router  