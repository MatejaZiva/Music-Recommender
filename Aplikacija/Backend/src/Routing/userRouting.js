import express from 'express'
const router = express.Router()
import authorization from '../Middleware/authorization.js'
import * as userControllers from '../Controllers/userController.js'
import uploadPicture from '../Middleware/uploadPicture.js'
import checkIfSamePassword from '../Services/checkIfSamePassword.js'
import checkUserTypeForUserCreation from '../Middleware/checkUserTypeForUserCreation.js'
import checkIfStandardUser from '../Middleware/checkIfStandardUser.js'
import createEmptyPictureRow from '../Middleware/insertPictureInDatabase.js'
import checkForName from '../Middleware/checkForName.js'
import checkIfBannedOrRemoved from '../Middleware/checkIfBannedOrRemoved.js'


router.post('/create', checkUserTypeForUserCreation, checkForName, userControllers.createUser)

router.patch('/confirm/:code', userControllers.confirmCode)

router.put('/login', userControllers.getUser)

router.patch('/resend/code', userControllers.resendCode)

router.post('/forgot/password', userControllers.sendMailForgotPassword)

router.patch('/forgot/password/:code', userControllers.forgotPassword)

router.put('/change/name',authorization, checkIfBannedOrRemoved, checkForName, userControllers.updateName)

router.put('/change/picture',authorization, checkIfBannedOrRemoved, createEmptyPictureRow, uploadPicture, userControllers.updatePicture)
//proveri
router.put('/change/password/:oldPassword',authorization, checkIfBannedOrRemoved, checkIfSamePassword, userControllers.updatePassword)

router.post('/change/description', authorization, checkIfBannedOrRemoved, userControllers.updateDescription)

//obrisi rutu za delete i uradi naizmenicno da radi lepo
router.post('/liked/song/:songId', authorization, checkIfBannedOrRemoved, checkIfStandardUser, userControllers.userLikedSong)

router.delete('/liked/song/delete/:songId', authorization, checkIfBannedOrRemoved, checkIfStandardUser, userControllers.removeLikedSong)

router.get('/liked/song/all', authorization, checkIfBannedOrRemoved, checkIfStandardUser, userControllers.getAllLikedSongs)

router.post('/page/songs/:songId', authorization, checkIfBannedOrRemoved, checkIfStandardUser, userControllers.postSongToPage)

router.post('/page/albums/:albumId', authorization, checkIfBannedOrRemoved, checkIfStandardUser, userControllers.postAlbumToPage)

router.delete('/page/songs/:songId', authorization, checkIfBannedOrRemoved, checkIfStandardUser, userControllers.removeSongFromPage)

router.delete('/page/albums/:albumId', authorization, checkIfBannedOrRemoved, checkIfStandardUser, userControllers.removeAlbumfromPage)


//nzm dal treba pazim kog tipa je user tipa kad gledas userPage a ti si artist ili admin,
router.get('/page/:userId', authorization, checkIfBannedOrRemoved, userControllers.getUserPage)

router.post('/liked/album/:albumId', authorization, checkIfBannedOrRemoved, checkIfStandardUser, userControllers.userLikedAlbum)

router.get('/liked/album/all', authorization, checkIfBannedOrRemoved, checkIfStandardUser, userControllers.getAllLikedAlbum)



export default router  