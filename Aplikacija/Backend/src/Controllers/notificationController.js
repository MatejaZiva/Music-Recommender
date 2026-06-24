import * as notificationServices from '../Services/notificationServices'
import {getIo} from '../webSocket/webSocketInit.js'
import { getAllFollowersId } from '../Services/artistFollowersService.js'


export async function getAllNotifications(req, res)
{
    try
    {
        const allNotifications = await notificationServices.getNotifications(req.userId)
        
        res.status(200).json(allNotifications)
    }
    catch(err)
    {
        res.sendStatus(500)
    }
}


export async function insertNewNotification(req, res)
{
    try
    {
        const followers = await getAllFollowersId(req.userId)
        if(followers.length === 0)
            return res.sendStatus(200)

        const io = getIo()
        await notificationServices.insertNotifications(followers ,req.userId, req.body.data)

        io.to(`artist_room_${req.userId}`).emit('new-notification',{message:req.body.data})

        res.sendStatus(201)
    }
    catch(err)
    {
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
        res.sendStatus(500)
    }
}


export async function removeAllNotifcation(req, res)
{
    if(!req.body.notifications || req.body.notifications.length === 0)
        return res.sendStatus(400)
    
    try
    {
        await notificationServices.deleteAllShownNotifications(req.userId, req.body.notifications)
        res.sendStatus(200)
    }
    catch(err)
    {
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
        res.sendStatus(500)
    }
}