import sql from '../../Config/databaseConnection.js'
import { getAllArtistFollowingId } from '../../Services/artistFollowersServices.js'

export default async function initialJoinHandler(userId, socket)
{

    try
    {
        const followingArtists = getAllArtistFollowingId(userId)

        followingArtists.foreach(artist =>
            {
                socket.join(`artist_room_${artist.artistid}`)
            })
    
    }
    catch(err)
    {
        socket.emit('error_occured', {message:"Unable to join artist rooms"})
    }
}