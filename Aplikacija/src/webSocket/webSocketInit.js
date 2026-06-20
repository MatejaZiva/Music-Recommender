import {Server} from 'socket.io'
import { webSocketAuth } from './webSocketAuth.js'
import SongHandler from './Handlers/SongHandler.js'
import commentMadeHandler from './Handlers/commentMadeHandler.js'
import addLike from '../webSocket/bufferForLikes.js'







export function webSocketInit(httpsServer)
{
    const io = new Server(httpsServer, {cors: {origin:'*'}})
    
    io.use(webSocketAuth)

    io.on("connection",(socket)=>
        {
            //mora dodas callback za proveru dal dobro proso ishod

            console.log(`User ${socket.userId} has connected`)
            
            socket.on("song-entered",(songId)=>
                {
                //ovde provera dal uopste ta pesma postoji    
                    SongHandler(socket, io, songId)
                })
            
            socket.on("comment-made",async (data) =>
                {
                    //provera za pesmu i komentar
                    await commentMadeHandler(socket, io, data)
                
                })

            socket.on("comment-liked", (commentId)=>
                {
                    // if(!socket.romms.has(`song_${songId}`))
                        // return
                    addLike(commentId)
                })


            //ne mora provera za exit 
            socket.on("song-exited", (songId) =>
            {
                socket.leave(`song_${songId}`)
            })

            
        })

}