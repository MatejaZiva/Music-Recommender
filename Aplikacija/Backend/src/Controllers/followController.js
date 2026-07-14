import * as artistFollowersServices from '../Services/artistFollowersServices.js'
import { getUserInfoForNotifications } from '../Services/userServices.js'
import { getIo } from '../webSocket/webSocketInit.js'
import {insertSystemBasedNotification} from '../Services/notificationServices.js'



export async function getFollowers(req, res)
{
    if(req.typeOfUser !== 'artist')
        return res.sendStatus(403)

    try
    {
         const followers = await artistFollowersServices.getAllFollowers(req.params.userId)
         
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
        await artistFollowersServices.insertFollowerIntoDatabase(req.params.artistId, req.userId)
        const [user] = await getUserInfoForNotifications(req.userId)
        const io = getIo()

        await insertSystemBasedNotification(user.id, req.params.artistId, null, Date.now(), null, 'new_follower')
        io.in(`user_${req.userId}`).socketsJoin(`artist_room_${req.params.artistId}`)
        io.to(`user_${req.params.artistId}`).emit(`new-follower`,{type:'new_follower' ,user: user})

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
       const [success] =  await artistFollowersServices.deleteFollower(req.params.artistId, req.userId)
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