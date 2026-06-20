





    export default function SongHandler(socket, io, songId)
    {
        socket.join('song_'+songId.toString())
    }