import dotenv from "dotenv/config"
import cookieParser from "cookie-parser"
import albumRouter from './src/Routing/albumRouting.js'
import songRouter from './src/Routing/songRouting.js'
import resetRouter from './src/Routing/refreshRouting.js'
import userRouter from  './src/Routing/userRouting.js'
import playlistRouter from './src/Routing/playlistRouting.js'
import express from 'express'
import { staticDirPath } from "./src/Config/pathsForUploading.js"
import searchRouter from './src/Routing/searchRouting.js'
import cors from 'cors'
import https from 'https'
import fs from 'fs'

const _5Minutes = 5*60*1000
const options = {maxAge:_5Minutes,extensions:['png','jpg','jpeg','mp3','wav'],fallthrough: false,immutable:false}
const app = express()

app.use(cookieParser())
app.use(express.json())
app.use(cors({origin: "http://localhost:5173", credentials: true}))

app.use('/static',express.static(staticDirPath,options))

app.use('/search',searchRouter)
app.use('/user',userRouter)

app.use('/playlist',playlistRouter)

app.use('/refresh',resetRouter)

app.use('/song',songRouter)

app.use('/album',albumRouter)


const server = https.createServer({key: fs.readFileSync("192.168.1.30+1-key.pem"),cert:fs.readFileSync("192.168.1.30+1.pem")},app)
    
server.listen(3000,"0.0.0.0", ()=>console.log('ja slusam sad'))

    

app.use('/',(req,res)=>{res.send("IZES MI KURAAAC")})
    
