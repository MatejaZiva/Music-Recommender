import {Server} from 'socket.io'
import { webSocketAuth } from './webSocketAuth.js'
import addLike from '../Services/bufferForLikes.js'
import initialJoinHandler from './Handlers/initialSocketJoinHandler.js'


let io



export function webSocketInit(httpsServer)
{
    io = new Server(httpsServer, {cors: {origin:'*'}})
    
    console.log("Uso sam webSocketInit")
    io.use(webSocketAuth)

    io.on("connection",(socket)=>
        {
            //mora dodas callback za proveru dal dobro proso ishod
            console.log(`[${new Date().toLocaleTimeString()}] Pokušaj konekcije...`);
            console.log(`User ${socket.userId} has connected`)
            socket.join(`user_${socket.userId}`)
            socket.on('disconnect', (reason) => {console.log(`Izaso sam iz app ${reason}`)})
            initialJoinHandler(socket.userId, socket)
            
        })

    
}


export function getIo()
{
    if(!io)
        return //treba error se baci

    return io
}