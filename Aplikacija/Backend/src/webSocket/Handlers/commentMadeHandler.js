import  {insertComment} from '../webSocketServices.js' 


// komentar sadrzi: id, songid, userid, comment, numberoflikes, dateWhenCreated
export default async function commentMadeHandler(socket, io, data)
{
    const savedData = await insertComment(data)
    // socket.to(`song_${data.songId}`).emit('new-comment',data)
    io.to(`song_${data.songId}`).emit('new-comment',savedData)
}