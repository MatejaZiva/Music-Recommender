import  deleteFile  from '../Services/fileDelete.js'
import * as albumServices from '../Services/albumServices.js'
import * as pictureServices from '../Services/pictureServices.js'
import path from 'path'
import putPictureLocation from '../Services/putPictureLocation.js';
import {getIo} from '../webSocket/webSocketInit.js'
import { getUserForFriendWebSocket } from '../Services/userServices.js';

export async function createAlbum(req,res)
{
    console.log("FILE:", req.file);
    console.log("BODY:", req.body);
    console.log("USER:", req.userId);
    console.log("Filename:", req.file.filename);
    console.log("Path: ",path)
    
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
        const albumId = await albumServices.insertAlbumIntoDatabase(req.body.name, req.userId, req.pictureId)
        res.status(201).json({albumId: albumId})
    }
    catch(err)
    {
        console.log("Ja sam u album create deo")
        console.log(err)
        res.status(500).json({message: message})
    }

}


export async function publish(req,res)
{

    try
    {
        const [numberOfSongs] = await albumServices.changePublishStatusDatabase(req.userId, req.params.albumId)

        if(numberOfSongs.songCount === 0)
            return res.sendStatus(400)
        
        const [artistInfo] = await albumServices.getAlbumAndArtistInfo(req.userId, req.params.albumId)
        
        const io = getIo()
        if(numberOfSongs.songCount > 1)
            io.to(`artist_room_${req.userId}`).emit('single-published', {artist: artistInfo})
        else
            io.to(`artist_room_${req.userId}`).emit('album-published', {artist: artistInfo})

        res.sendStatus(200)
    }
    catch(err)
    {
        console.log("Ja sam u publish deo")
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
        res.sendStatus(500)
    }
}