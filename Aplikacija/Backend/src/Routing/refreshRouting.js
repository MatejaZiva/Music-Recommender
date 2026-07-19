import * as resetController from '../Controllers/resetController.js'
import express from 'express'
const router = express.Router()



router.post("/logout", resetController.deleteRefreshToken)

router.post("/create", resetController.getNewSessionToken)


export default router