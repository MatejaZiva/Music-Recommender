import * as userServices from '../Services/userServices.js'
import sessionTokenCreate from '../Config/sessionTokenCreate.js'
import refreshTokenCreation from '../Config/refreshToken.js'
import {insertNewRefreshToken} from '../Services/refreshServices.js'
import hashFunction from '../Config/hashFunction.js'
import * as pictureServices from '../Services/pictureServices.js'
import fileDelete from '../Services/fileDelete.js'
import path from 'path'
import crypto from 'crypto'



export async function getUser (req,res)   
{
    let returnedUser
    console.log("ASFsafasfsf")
    try
    {
        returnedUser = await userServices.getUserFromDatabase(req.body.username,hashFunction(req.body.password))
        await userServices.getUserFromDatabase(req.body.username,hashFunction(req.body.password))
    }
    catch(err)
    {
        console.log(err)
        res.status(500).send(err)
        return
    }
    if(returnedUser.length === 0)
        {  
            res.status(404).json
            (
                {
                    "success": false,
                    "message": "The username/password was not correct"
                }
            )
        } 
        else    
            {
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
    try
    {
         await userServices.putUserIntoDatabase(req.name,req.body.typeOfUser,req.body.username,hashFunction(req.body.password))
    }
    catch(err)
    {
        if(err.code === '23505')
            return res.sendStatus(409)

        return res.sendStatus(500)
    }

    res.sendStatus(201)
}


export async function deleteUser(req,res)
{
}


export async function updateName(req,res)
{
    try
    {
        await userServices.changeName(req.userId,req.name)
    }
    catch(err)
    {
        return res.sendStatus(500)
    }

    res.sendStatus(200)
}


export async function updatePicture(req,res)
{
    let pictureId
    try
    {
        
        pictureId = await pictureServices.insertPictureIntoDatabase(path.join('media', 'pictures', req.uniqueFileName))
    }
    catch(err)
    {
        await fileDelete(req.file.path)   
        return res.sendStatus(500)
    }
    
    try
    {
        await userServices.changePicture(req.userId,pictureId)
    }
    catch(err)
    {
        await fileDelete(req.file.path)   
        return res.sendStatus(500)
    }

    res.sendStatus(200)
}


export async function updatePassword(req,res)
{
    try
    {
      await userServices.changePassword(req.userId,hashFunction(req.password))
    }
    catch(err)
    {
        return res.sendStatus(500)
    }

    res.sendStatus(200)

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
        res.sendStatus(500)
    }
}


export async function getUserPage(req, res) 
{
    try
    {
        const [typeOfUser] = userServices.getTypeOfUser(req.params.userId)
        let userPage
        if(typeOfUser.type === 'standard')
        {
            userPage = await userServices.getStandardUserPage(req.params.userId)
        }
        else if (typeOfUser.type === 'artist')
        {
            userPage = await userServices.getArtistPage(req.userId, req.typeOfUser, req.params.userId)
        }

    }   
    catch(err)
    {
        res.sendStatus(500)
    } 
}