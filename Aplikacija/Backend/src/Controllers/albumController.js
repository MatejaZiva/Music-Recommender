import  deleteFile  from '../Services/fileDelete.js'
import * as albumServices from '../Services/albumServices.js'
import * as pictureServices from '../Services/pictureServices.js'
import path from 'path'
import putPictureLocation from '../Services/putPictureLocation.js';
import {getIo} from '../webSocket/webSocketInit.js'
import { getUserForFriendWebSocket } from '../Services/userServices.js';
import {insertSystemBasedNotification} from '../Services/notificationServices.js'
import { getAllFollowersId } from '../Services/artistFollowersServices.js';


export async function createAlbum(req,res)
{
    let pictureId
    try
    {
        await putPictureLocation(req.pictureId, req.uniqueFileName)
    }
    catch(err)
    {
        console.log(err)
        return res.status(500).json({message:"Database has"})
    }

    try
    {
        const albumId = await albumServices.insertAlbumIntoDatabase(req.name, req.userId, req.pictureId)
        res.status(201).json({albumId: albumId})
    }
    catch(err)
    {
        console.log(err)
        res.status(500).json({message: message})
    }

}


export async function publish(req,res)
{

    try
    {
        const [numberOfSongs] = await albumServices.changePublishStatusDatabase(req.userId, req.params.albumId)

        console.log("BROJ PESAMA", numberOfSongs)
        if(numberOfSongs.songCount === 0)
            return res.sendStatus(400)
        
        const [artistInfo] = await albumServices.getAlbumAndArtistInfo(req.userId, req.params.albumId)
        let followers = await getAllFollowersId(req.userId)
        
        if (!Array.isArray(followers)) 
                followers = [followers]
            
        await insertSystemBasedNotification(req.userId, followers, artistInfo.albumName, Date.now(), req.params.albumId, 'album_release')

        const io = getIo()
        if(parseInt(numberOfSongs.songCount) === 1)
            io.to(`artist_room_${req.userId}`).emit('single-published', {albumArtistInfo: artistInfo})
        else
            io.to(`artist_room_${req.userId}`).emit('album-published', {albumArtistInfo: artistInfo})

        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        return res.sendStatus(500)
    }
}


export async function getAlbumsFromArtist(req,res)
{
    try
    {
        const albums = await albumServices.getAllAlbumsFromArtist(req.params.artistId)

        if(albums.length === 0)
                res.sendStatus(404)
            else
                res.status(200).json(albums)     
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }

}


export async function getAlbumContents(req,res)
{
    try
    {
        const songs = await albumServices.getSongsFromAlbum(req.params.albumId)
    
        console.log(songs)
        res.status(200).json(
            {
                albumInfo: req.albumInfo,
                songs: songs
            })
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
        await albumServices.deleteAlbum(req.userId, req.params.albumId)
        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}