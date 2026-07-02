import * as resetController from '../Controllers/resetController.js'
import express from 'express'
const router = express.Router()



router.post("/logout", resetController.deleteResetToken)

router.post("/create", resetController.getNewSessionToken)


export default router