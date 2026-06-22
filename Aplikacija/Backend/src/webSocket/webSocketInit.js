import {Server} from 'socket.io'
import { webSocketAuth } from './webSocketAuth.js'
import SongHandler from './Handlers/SongHandler.js'
import commentMadeHandler from './Handlers/commentMadeHandler.js'
import addLike from '../Services/bufferForLikes.js'
import initialJoinHandler from './Handlers/initialSocketJoinHandler.js'
import { sendNotifacionHandler } from './Handlers/sendNotificationHandler.js'


let io



export function webSocketInit(httpsServer)
{
    io = new Server(httpsServer, {cors: {origin:'*'}})
    
    console.log("Uso sam webSocketInit")
    io.use(webSocketAuth)

    io.on("connection",(socket)=>
        {
            //mora dodas callback za proveru dal dobro proso ishod
            //mozda treba aki da uradi da se pozove opet fetch za webSocket nisam siguran
            console.log(`[${new Date().toLocaleTimeString()}] Pokušaj konekcije...`);
            console.log(`User ${socket.userId} has connected`)
            socket.join(`user_${socket.userId}`)

            initialJoinHandler(socket.userId, socket)
            
        })
}


export function getIo()
{
    if(!io)
        return //treba error se baci

    return io
}