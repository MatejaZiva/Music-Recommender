import express from 'express'
import authorization from '../Middleware/authorization.js'
const router = express.Router()
import searchController from '../Controllers/searchController.js'



router.get('/',searchController)





export default router