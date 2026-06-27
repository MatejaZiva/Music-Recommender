import  deleteFile  from '../Services/fileDelete.js'
import * as albumServices from '../Services/albumServices.js'
import * as pictureServices from '../Services/pictureServices.js'
import path from 'path'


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
        pictureId = await pictureServices.insertPictureIntoDatabase(path.join('media', 'pictures', req.uniqueFileName))
    }
    catch(err)
    {
        console.log(err)
        return res.status(500).json({message:"Database has"})
    }

    let albumId
    try
    {
        albumId = await albumServices.insertAlbumIntoDatabase(req.body.name, req.userId, pictureId)
    }
    catch(err)
    {
        const statusFromDelete =  await deleteFile(req.file.destination)
        //treab se i brise iz baze
        let message = "Deletion has succeeded"
        if(statusFromDelete === 500) 
            message = "Deletion has failed"

        return res.status(500).json({message: message})
    }

    res.status(201).json({albumId:albumId})
}


export async function publish(req,res)
{

    let succeeded
    try
    {
        console.log("OVO SU PUBLISH PARAMETRI:" ,req.userId, req.params.albumId)
        succeeded = await albumServices.changePublishStatusDatabase(req.userId, req.params.albumId)
    }
    catch(err)
    {
        return res.sendStatus(500)
    }

    if(succeeded.length === 0)
    {
        return res.sendStatus(204)
    }

    //treba za notifikacije se postavi 
    res.sendStatus(200)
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
    
        res.status(200).json(songs)
    }
    catch(err)
    {
        res.sendStatus(500)
    }
}