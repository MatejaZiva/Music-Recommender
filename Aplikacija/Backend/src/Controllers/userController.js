import * as userServices from '../Services/userServices.js'
import sessionTokenCreate from '../Config/sessionTokenCreate.js'
import refreshTokenCreation from '../Config/refreshToken.js'
import {insertNewRefreshToken} from '../Services/refreshServices.js'
import hashFunction from '../Config/hashFunction.js'
import * as pictureServices from '../Services/pictureServices.js'
import fileDelete from '../Services/fileDelete.js'
import path from 'path'
import crypto from 'crypto'
import putPictureLocation from '../Services/putPictureLocation.js'
import { sendMail } from '../Services/sendMail.js'
import { validate } from 'email-validator'

export async function getUser (req,res)   
{
    let returnedUser
    try
    {
        returnedUser = await userServices.getUserFromDatabase(req.body.username, hashFunction(req.body.password))
    }
    catch(err)
    {
        console.log(err)
        res.status(500).send(err)
        return
    }
    if(returnedUser.length === 0)
        {  
            res.status(404).json(
                {
                    "success": false,
                    "message": "The username/password was not correct"
                }
            )
        } 
        else    
            {
                if(returnedUser[0].banned === true && (returnedUser[0].banDuration === null || returnedUser[0].banDuration > Date.now()))
                {
                    return res.status(403).json(
                        {
                            banned: true,
                            duration: returnedUser[0].banDuration - Date.now() 
                        })
                }

                await userServices.unbanUser(returnedUser[0].id)

                let payload = {id:returnedUser[0].id,typeofuser:returnedUser[0].typeofuser, random: crypto.randomUUID()} 
                let accesssToken = sessionTokenCreate(payload)
                let refreshTokenStruct = refreshTokenCreation()
                try
                {
                    await insertNewRefreshToken(hashFunction(refreshTokenStruct.refreshToken), returnedUser[0].id, returnedUser[0].typeofuser)
                }
                catch(err)
                {
                    res.sendStatus(500)
                     console.log(err)
                    return
                }
                

                res.cookie("refreshToken",refreshTokenStruct.refreshToken,{httpOnly: true,secure:true,sameSite:"none",maxAge:refreshTokenStruct.maxAge})
                res.status(200).json({
                    user: returnedUser,
                    token: accesssToken
                })
            }
}


export async function createUser(req, res)
{
    if(!req.body || !req.body.username || !req.body.typeOfUser || !req.body.password)
        return res.sendStatus(400)

    try
    {
        if(!validate(req.body.username))
        {
            console.log("Validate bool",validate(req.body.username))
            return res.sendStatus(400)
        }

        const [user] = await userServices.putUserIntoDatabase(req.name, req.body.typeOfUser, req.body.username, hashFunction(req.body.password))
        
        await sendMail(user.id, user.username, 'registration')
    }
    catch(err)
    {
        if(err.code === '23505')
            return res.sendStatus(409)

        console.log(err)
        return res.sendStatus(500)
    }

    res.sendStatus(201)
}


export async function confirmCode(req, res)
{
    if(!req.body || !req.body.username || !req.body.verificationType)
        return res.sendStatus(400)
    
    try
    {
        const success = await userServices.confirmCodeDB(hashFunction(req.params.code), req.body.username, req.body.verificationType)

        if(!success)
            return res.sendStatus(400)

        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function sendMailForgotPassword(req, res)
{
    if(!req.body || !req.body.username)
        return res.sendStatus(400)

    try
    {
        const [userId] = await userServices.getIdFromUsername(req.body.username)
        await sendMail(userId.id, req.body.username, 'reset')
        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }

}

export async function resendCode(req, res) 
{
    if(!req.body || !req.body.username || !req.body.verificationType)
        return res.sendStatus(400)

    try
    {
        const [userId] = await userServices.getIdFromUsername(req.body.username)
        await sendMail(userId.id, req.body.username, req.body.verificationType)
        res.sendStatus(200)
    }   
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}

export async function deleteUser(req,res)
{
}


export async function updateName(req,res)
{
    try
    {
        await userServices.changeName(req.userId, req.name)
    }
    catch(err)
    {
        console.log(err)
        return res.sendStatus(500)
    }

    res.sendStatus(200)
}


export async function updatePicture(req,res)
{
    try
    {

        await putPictureLocation(req.pictureId, req.uniqueFileName)
    }
    catch(err)
    {
        console.log(err)
        return res.sendStatus(500)
    }
    
    try
    {
        await userServices.changePicture(req.userId, req.pictureId)
    }
    catch(err)
    {
        // await fileDelete(req.file.path)   
        console.log(err)
        return res.sendStatus(500)
    }

    res.sendStatus(200)
}


export async function forgotPassword(req, res)
{
    if(!req.body || !req.body.username || !req.body.password)
        return res.sendStatus(400)

    try
    {
        const success = await userServices.forgotPasswordChange(req.body.username, hashFunction(req.body.password), hashFunction(req.params.code))

        if(!success)
            return res.sendStatus(400)

        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function updatePassword(req,res)
{
    if(!req.body || !req.body.password)
        return res.sendStatus(400)

    try
    {
      const [success] = await userServices.changePassword(req.userId, hashFunction(req.params.oldPassword), hashFunction(req.body.password))

      if(!success)
        return res.sendStatus(404)

      
      res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        return res.sendStatus(500)
    }

}


export async function userLikedSong(req, res) 
{

    try
    {

        const success = await userServices.insertLikedSong(req.userId, req.params.songId)

        if(success.length === 0)
        {
            return res.sendStatus(400)
        }

        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function removeLikedSong(req, res)
{
    try
    {
        await userServices.deleteLikedSong(req.userId, req.params.songId)
        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function checkIfLikedSong(req, res)
{
    try
    {
        const success = await userServices.checkLikedSong(req.userId, req.params.songId)
        if(success.length === 0)
            return res.sendStatus(404)

        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function getAllLikedSongs(req, res)
{
 try
    {
        const likedSongs = await userServices.allLikedSongs(req.userId)

        res.status(200).json(likedSongs)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function getUserPage(req, res) 
{

    try
    {
        const [typeOfUser] =  await userServices.getTypeOfUser(req.params.userId)

        let userPage
        if(typeOfUser.type === 'standard')
        {
            userPage = await userServices.getStandardUserPage(req.params.userId, req.userId)
        }
        else if (typeOfUser.type === 'artist')
        {
            userPage = await userServices.getArtistPage(req.userId, req.params.userId)
        }

        userPage.isBanned = 0
        userPage.isBannedForever = 0
        if(req.typeOfUser === 'administrator')
        {
            const [result] = await userServices.getInfoIfBanned(req.params.userId)

            if(result)
            {
                userPage.isBanned = result.banned
                userPage.isBannedForever = result.banduration === null
            }            
        }

        if(userPage === null)
            res.sendStatus(400)

        res.status(200).json({userPage: userPage})
    }   
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    } 
}


export async function postSongToPage(req, res)
{
    try
    {
        const success = await userServices.postSongToUserPage(req.userId, req.params.songId)
        
        if(success.length === 0)
            return res.sendStatus(400)

        res.sendStatus(201)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function postAlbumToPage(req, res)
{
    try
    {
        const success = await userServices.postAlbumToUserPage(req.userId, req.params.albumId)

        if(success.length === 0)
            return res.sendStatus(400)

        res.sendStatus(201)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function removeSongFromPage(req, res)
{
    try
    {
        await userServices.deleteSongFromPage(req.userId, req.params.songId)
        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function removeAlbumfromPage(req, res)
{
    try
    {
        await userServices.deleteAlbumFromPage(req.userId, req.params.albumId)
        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function updateDescription(req, res) 
{
    if(!req.body.description || req.body.description.length > 100)
        return res.sendStatus(400)
    
    try
    {
        await userServices.changeDescription(req.userId, req.body.description)
        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
    
}


export async function userLikedAlbum(req, res) 
{
    try
    {
        const [success] = await userServices.insertLikedAlbum(req.userId, req.params.albumId)

        if(!success)
        {
            const [deletionSuccess] = await userServices.removeLikedAlbum(req.userId, req.params.albumId)

            if(!deletionSuccess)
                return res.sendStatus(404)

            return res.status(200).json({albumLiked: false})
        }
        
        return res.status(200).json({albumLiked: true})
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function checkIfLikedAlbum(req, res) 
{
    try
    {
        await userServices.checkLikedAlbum(req.userId, req.params.albumId)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}

export async function getAllLikedAlbum(req, res) 
{
    try
    {
        const likedAlbums = await userServices.allLikedAlbums(req.userId)
        res.status(200).json(likedAlbums)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}

