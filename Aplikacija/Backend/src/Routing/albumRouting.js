import express from 'express'
const router = express.Router()
import authorization from '../Middleware/authorization.js'
import checkIfArtist from '../Middleware/checkIfArtist.js'
import * as albumController from '../Controllers/albumController.js'
import uploadPictureFunction from '../Middleware/uploadPicture.js'
import checkIfAlbumExists from '../Middleware/checkIfAlbumExists.js'
import createEmptyPictureRow from '../Middleware/insertPictureInDatabase.js'
import checkForName from '../Middleware/checkForName.js'

router.post('/create', authorization, checkIfArtist, createEmptyPictureRow, uploadPictureFunction, checkForName, albumController.createAlbum)

router.get('/artist/:artistId', authorization, albumController.getAlbumsFromArtist)

router.put('/publish/:albumId', authorization, checkIfArtist, albumController.publish)

router.get('/retrieve/:albumId', authorization, checkIfAlbumExists, albumController.getAlbumContents)

router.delete('/:albumId', authorization, checkIfArtist, albumController.deleteAlbum)




export default router