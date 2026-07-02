import * as aristsFollowersServices from '../Services/artistFollowersServices.js'
import { getUserForFriendWebSocket } from '../Services/userServices.js'
import { getIo } from '../webSocket/webSocketInit.js'


export async function getFollowers(req, res)
{
    if(req.typeOfUser !== 'artist')
        return res.sendStatus(403)

    try
    {
         const followers = await aristsFollowersService.getAllFollowers(req.params.userId)
         
         return res.status(200).json(followers)
    }
    catch(err)
    {
        res.sendStatus(500)
    }
}


export async function insertNewFollower(req, res)
{
    if(parseInt(req.params.artistId) === req.userId)
    {
        return res.sendStatus(400)
    }

    try
    {
        await aristsFollowersServices.insertFollowerIntoDatabase(req.params.artistId, req.userId)
        const [user] = await getUserForFriendWebSocket(req.userId)
        const io = getIo()
        io.in(`user_${req.userId}`).socketsJoin(`artist_room_${req.params.artistId}`)
        
        io.to(`user_${req.params.artistId}`).emit(`new-follower`,{user: user})
        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        if(err.code === 23505)
        {
            return res.sendStatus(409)
        }
        res.sendStatus(500)
    }
}


export async function unfollowArtist(req, res)
{
    
    try
    {
        console.log("UNFOLLLOOOOOW")
       const [success] =  await aristsFollowersServices.deleteFollower(req.params.artistId, req.userId)
       console.log(success)
       if(!success)
       {
            return res.sendStatus(200)
       }

       const io = getIo()
       
       io.in(`user_${req.userId}`).socketsLeave(`artist_room_${req.params.artistId}`)
       res.sendStatus(200)

    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}