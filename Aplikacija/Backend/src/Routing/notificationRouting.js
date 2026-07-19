import express from 'express'
const router = express.Router()
import * as notificationController from '../Controllers/notificationController.js'
import authorization from '../Middleware/authorization.js'
import checkIfArtist from '../Middleware/checkIfArtist.js'
import checkIfBannedOrRemoved from '../Middleware/checkIfBannedOrRemoved.js'


router.use(authorization)
router.use(checkIfBannedOrRemoved)

//unos notifikacija svakom korisniku
router.post('/insert', notificationController.insertCustomNotification)


//za get da dobije sve notifikacije
router.get('/load/:timeStamp', notificationController.getInitialNotifications)

router.get('/load/more/:timeStamp/:lastIsRead/:lastCreatedAt/:lastId', notificationController.getMoreNotifications)

//za websocket kada stigne notifikacija a on gleda notifikacije
router.patch('/read/:notificationId', notificationController.notificationHasBeenRead)

router.delete('/remove/all', notificationController.removeAllNotifcation)

router.delete('/remove/:notificationId', notificationController.removeSingleNotifcation)

router.patch('/read', notificationController.markNotificationsAsRead)

//mora get metoda za broj notifiakcija
router.get('/count', notificationController.getNotificationsCount)





export default router