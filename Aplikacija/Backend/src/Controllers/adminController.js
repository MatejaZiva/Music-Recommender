import * as adminServices from '../Services/adminServices.js'
import banDurations from '../Config/banDurations.js'
import {getIo} from '../webSocket/webSocketInit.js'
import hashFunction from '../Config/hashFunction.js'
import { deleteAllRefreshTokensForUser } from '../Services/refreshServices.js'



export async function createAdmin(req, res)
{
    try
    {
        await adminServices.createAdminDatabase(req.body.username, req.body.password)
        res.sendStatus(201) 
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function banUser(req, res) 
{

    // if(req.typeOfUser === 'administrator')
    //     return res.sendStatus(400)

    if(!req.query || !req.query.duration)
        return res.sendStatus(400)

    if(!(req.query.duration in banDurations))
        return res.sendStatus(400)

    try
    {   
        await adminServices.banUserDatabase(req.params.userId, banDurations[req.query.duration])
        const io = getIo()
        io.to(`user_${req.params.userId}`).emit('banned', "You have been banned for violating the terms of service")
        deleteAllRefreshTokensForUser(req.params.userId)
        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
    
}


export async function deleteComment(req, res) 
{
    try
    {
        await adminServices.removeComment(req.params.commentId)
        res.sendStatus(200)
    }   
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function deleteAlbum(req, res)
{
    try
    {
        await adminServices.removeAlbum(req.params.albumId)
        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function deletePlaylist(req, res)
{
    try
    {
        await adminServices.removePlaylist(req.params.playlistId)
        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function deleteUser(req, res)
{
    try
    {
        await adminServices.removeUser(req.params.userId)
        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function unbanUser(req, res)
{
    try
    {
        await adminServices.unbanUserDB(req.params.userId)

        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}
