import express from 'express'
const router = express.Router()
import authorization from '../Middleware/authorization.js'
import checkIfArtist from '../Middleware/checkIfArtist.js'
import * as albumController from '../Controllers/albumController.js'
import uploadPictureFunction from '../Middleware/uploadPicture.js'
import checkIfAlbumExists from '../Middleware/checkIfAlbumExists.js'



router.post('/create',authorization,checkIfArtist,uploadPictureFunction,albumController.createAlbum)

router.put('/publish/:albumId',authorization,checkIfArtist,checkIfAlbumExists,albumController.publish)

router.get('/:albumId/artist/:artistId',authorization,albumController.getAlbumsFromArtist)

router.get('/retrieve/:albumId',authorization,checkIfAlbumExists,albumController.getAlbumContents)

export default router