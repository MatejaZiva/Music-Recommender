import dotenv from "dotenv/config"
import cookieParser from "cookie-parser"
import express from 'express'
import logger from '../Backend/src/Middleware/logger.js'

import pictureStatic from './src/Config/expressStatic.js'
import albumRouter from './src/Routing/albumRouting.js'
import songRouter from './src/Routing/songRouting.js'
import refreshRouter from './src/Routing/refreshRouting.js'
import userRouter from  './src/Routing/userRouting.js'
import playlistRouter from './src/Routing/playlistRouting.js'
import friendshipRouter from './src/Routing/friendshipRouting.js'
import followRouter from './src/Routing/followRouting.js'
import searchRouter from './src/Routing/searchRouting.js'
import commentRouter from './src/Routing/commentRouting.js'
import adminRouter from './src/Routing/adminRouting.js'
import notificationRouter from './src/Routing/notificationRouting.js'

import cors from 'cors'
import https from 'https'
import fs from 'fs'
import { webSocketInit} from "./src/webSocket/webSocketInit.js"
import { log } from "console"

const app = express()
app.use(cookieParser())
app.use(express.json())
app.use(cors({origin: "http://localhost:5173", credentials: true}))
app.use(logger)




//router.put('/change/password/:oldPassword',authorization, checkIfBannedOrRemoved, checkIfSamePassword, userControllers.updatePassword)

//sve proveri za recommendation algoritam


// //za websocket kada stigne notifikacija a on gleda notifikacije
//doda rutu za menjanje imena user-a

//lyrics provera
//counter za notifikacije da resi 
app.use('/media', pictureStatic)

app.use('/search', searchRouter)

app.use('/user', userRouter)

app.use('/playlist', playlistRouter)

app.use('/refresh', refreshRouter)

app.use('/song', songRouter)

app.use('/album', albumRouter)

app.use('/friend', friendshipRouter)

app.use('/notification', notificationRouter)

app.use('/follow', followRouter)

app.use('/comment', commentRouter)

app.use('/admin', adminRouter)


const httpsServer = https.createServer({key: fs.readFileSync("192.168.1.30+1-key.pem"),cert:fs.readFileSync("192.168.1.30+1.pem")},app)
    
webSocketInit(httpsServer)
httpsServer.listen(3000,"0.0.0.0", ()=>console.log('ja slusam sad'))

app.use('/',(req,res)=>{res.send("Default putanja, ovo ne smes da vidis!")})
