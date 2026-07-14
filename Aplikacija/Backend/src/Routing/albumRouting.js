import express from 'express'
const router = express.Router()
import authorization from '../Middleware/authorization.js'
import checkIfArtist from '../Middleware/checkIfArtist.js'
import * as albumController from '../Controllers/albumController.js'
import uploadPictureFunction from '../Middleware/uploadPicture.js'
import checkIfAlbumExists from '../Middleware/checkIfAlbumExists.js'
import createEmptyPictureRow from '../Middleware/insertPictureInDatabase.js'
import checkForName from '../Middleware/checkForName.js'
import checkIfBannedOrRemoved from '../Middleware/checkIfBannedOrRemoved.js'

router.use(authorization)
router.use(checkIfBannedOrRemoved)


router.post('/create', checkIfArtist, createEmptyPictureRow, uploadPictureFunction, checkForName, albumController.createAlbum)

router.get('/artist/:artistId', albumController.getAlbumsFromArtist)

router.put('/publish/:albumId', checkIfArtist, albumController.publish)

router.get('/retrieve/:albumId', checkIfAlbumExists, albumController.getAlbumContents)

router.delete('/:albumId', checkIfArtist, albumController.deleteAlbum)




export default router