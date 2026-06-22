import express from 'express'
const router = express.Router()
import * as notificationController from '../Controllers/notificationController.js'
import authorization from '../Middleware/authorization.js'
import checkIfArtist from '../Middleware/checkIfArtist.js'


router.use(authorization)

//unos notifikacija svakom korisniku
router.post('/insert', checkIfArtist, notificationController.insertNewNotification)

//za get da dobije sve notifikacije
router.get('/load', notificationController.getAllNotifications)

//za websocket kada stigne notifikacija a on gleda notifikacije
router.patch('/read/:notificationId',notificationController.notificationHasBeenRead)

router.delete('/remove/:notificationId', notificationController.removeSingleNotifcation)

router.delete('/remove/all', notificationController.removeAllNotifcation)






export default router