import * as friendServices from '../Services/friendServices.js'
import { getIo } from '../webSocket/webSocketInit.js'
import {getUserForFriendWebSocket} from '../Services/userServices.js'
import { json } from 'express'



export async function sendFriendRequest(req, res)
{
    try
    {
        if(req.userId === parseInt(req.params.destUserId))
            return res.sendStatus(400)
        
        const success = await friendServices.insertNewFriendRequest(req.userId, req.params.destUserId)

        if(success.length === 0)
            return res.sendStatus(409)

        const io = getIo()
        const [sourceUser] = await getUserForFriendWebSocket(req.userId)        
        io.to(`user_${req.params.destUserId}`).emit('new-friend-request',{user: sourceUser})
        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function acceptFriendRequest(req, res)
{

    if(req.userId === parseInt(req.params.sourceUserId))
            return res.sendStatus(400)

    console.log("Accept friend request")
    try
    {
        const success = await friendServices.acceptFriendRequest(req.params.sourceUserId, req.userId)

        if(success.length === 0)
            return res.sendStatus(404)

        const io = getIo()
        const [destUser] = await getUserForFriendWebSocket(req.userId)

        io.to(`user_${req.params.sourceUserId}`).emit('friend-request-accepted',{user: destUser} )
        res.sendStatus(200)
    }
    catch(err)
    {
        res.sendStatus(500)
    }
    
}


export async function unfriendFriend(req, res) 
{
    if(req.userId === parseInt(req.params.userId))
            return res.sendStatus(400)
    try
    {
        const success = await friendServices.unfriendFriend(req.userId, req.params.userId)

        if(success.count !== 0)
        {
            const io = getIo()
            io.to(`user_${req.params.userId}`).emit('unfriend',{user: req.userId})
        }

        res.sendStatus(200)
    }
    catch(err)
    {
        res.sendStatus(500)
    }
}


export async function requestAnswer(req, res)
{
    if(req.userId === parseInt(req.params.userId))
        return res.sendStatus(400)


    console.log("Odgovor accept/decline friend request")
    try
    {
        const condition = JSON.parse(req.params.decline.toString().toLowerCase())
        const io = getIo()
        if(condition)
        {
            //req.userId decline on je destinationId
            const success = await friendServices.handleFriendRequest(req.params.userId, req.userId)

            if(success.count !== 0)
                io.to(`user_${req.params.userId}`).emit('friend-request-declined', {user: req.userId})
        }
        else
        {
            //req.userId cancel request on je sourceId
             const success = await friendServices.handleFriendRequest(req.userId, req.params.userId)

             if(success.count !== 0)
                io.to(`user_${req.params.userId}`).emit('friend-request-removed', {user: req.userId})
        }
        res.sendStatus(200)
    }
    catch(err)
    {
        if(err.name === 'SyntaxError')
            return res.sendStatus(400) //puko je jer decline nije true/false vec nesto random

        res.sendStatus(500)
    }
}


export async function getListAllFriends(req, res)
{
    try
    {
        const friends = await friendServices.getAllFriends(req.userId)
        res.status(200).json(friends)
    }
    catch(err)
    {
        res.sendStatus(500)
    }
}


export async function getListAllFriendRequests(req, res)
{
    console.log("ASFASGASGSAGASGSAGAS")
    try
    {
        const friendRequests = await friendServices.getAllFriendRequests(req.userId)
        console.log("OVO SU FRIEND REQUESTS", friendRequests)
        res.status(200).json(friendRequests)
    }
    catch(err)
    {
        res.sendStatus(500)
    }
}