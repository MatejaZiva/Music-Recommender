import * as notificationServices from '../Services/notificationServices.js'
import {getIo} from '../webSocket/webSocketInit.js'
import { getAllFollowersId } from '../Services/artistFollowersServices.js'
import { getUserInfoForNotifications } from '../Services/userServices.js'


export async function getInitialNotifications(req, res)
{
    try
    {
        const notifications = await notificationServices.getNotifications(req.userId, req.params.timeStamp)
        
        res.status(200).json(notifications)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}



export async function getMoreNotifications(req, res)
{
    try
    {
        const notifications = await notificationServices.getMoreNotificationsDB(req.userId, req.params.timeStamp, req.params.lastIsRead, req.params.lastCreatedAt, req.params.lastId)
        
        res.status(200).json(notifications)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}

export async function insertCustomNotification(req, res)
{
    try
    {
        const io = getIo()
        let followers = await getAllFollowersId(req.userId)
        if(followers.length === 0)
            res.sendStatus(200)

        if (!Array.isArray(followers)) 
                followers = [followers]
            
        await notificationServices.insertNotifications(followers, req.userId, req.body.data)

        const [artistInfo] = await getUserInfoForNotifications(req.userId)
        io.to(`artist_room_${req.userId}`).emit('new-notification',{type:'custom', artistInfo: artistInfo, message:req.body.data})

        res.sendStatus(201)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function markNotificationsAsRead(req, res)
{
    try
    {
        await notificationServices.markNotificationsAsReadDB(req.body.notifications)
            
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}

export async function notificationHasBeenRead(req, res)
{
    try
    {
        await notificationServices.notificationHasBeenRead(req.params.notificationId, req.userId)
        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function removeSingleNotifcation(req, res)
{
    try
    {
        await notificationServices.deleteSingeShownNotification(req.userId, req.params.notificationId)
        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function removeAllNotifcation(req, res)
{
    if(!req.body ||!req.body.notifications || req.body.notifications.length === 0)
        return res.sendStatus(400)
    
    try
    {
        await notificationServices.deleteAllShownNotifications(req.userId, req.body.notifications)
        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function getNotificationsCount(req, res)
{
    try
    {
        const notificationCount = await notificationServices.getNotificationCount(req.userId)
        res.status(200).json(notificationCount)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}