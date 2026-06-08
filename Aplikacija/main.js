import dotenv from "dotenv/config"
import cookieParser from "cookie-parser"
import albumRouter from './src/Routing/albumRouting.js'
import songRouter from './src/Routing/songRouting.js'
import resetRouter from './src/Routing/refreshRouting.js'
import userRouter from  './src/Routing/userRouting.js'
import playlistRouter from './src/Routing/playlistRouting.js'
import express from 'express'



const app = express()

app.use(express.json())
app.use(cookieParser())

app.use('/user',userRouter)

app.use('/playlist',playlistRouter)

app.use('/reset',resetRouter)

app.use('/song',songRouter)

app.use('/album',albumRouter)
app.listen(3000,()=>console.log('ja slusam sad'))