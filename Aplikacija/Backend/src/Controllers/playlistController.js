import * as playlistServices from '../Services/playlistServices.js'
import putPictureLocation from '../Services/putPictureLocation.js'


//prvo mora upload slike pa tek onda ostalo
//playlist ima name,visibility, slikuID,userID
export async function createEmptyPlaylist(req,res)
{   

    if(req.typeOfUser === 'admin')
        return

    if(req.typeOfUser === 'artist')
        req.body.visibility = 'private'

    try
    {
        await putPictureLocation(req.pictureId, req.uniqueFileName)
        await playlistServices.makeInDatabase(req.name, req.pictureId, req.body.visibility, req.userId)
        res.sendStatus(201)
    }
    catch(err)
    {
        res.sendStatus(500)
    }
}


export async function updatePlaylist(req,res)
{
    if(req.typeOfUser ==='admin')
        return

    try
    {
        if(req.name)
        {
            await playlistServices.changeNameInDatabase(req.params.playlistId,req.body.name)
        }
            
        if(req.body.visibility && req.typeOfUser === 'standard')
        {
            await playlistServices.changeVisibilityInDatabase(req.params.playlistId,req.body.visibility)
        }
                
        res.sendStatus(204)
    }
    catch(err)
    {
        res.sendStatus(500)
    }
                
}

export async function getSingularPlaylist(req,res)
{
    
    try
    {
        const playlist = await playlistServices.getSingleFromDatabase(req.params.playlistId)
        if(playlist.length === 0)
        {
            res.sendStatus(404)
        }
        else
        {
            res.status(200).json(playlist)
        }
    }
    catch(err)
    {
        res.sendStatus(500)
    }
}


export async function getAllPlaylistsMe(req,res)
{
    try
    {
       const playlists = await playlistServices.getAllFromDatabaseMe(req.userId)
       res.status(200).json(playlists)
    }
    catch(err)
    {
        return res.sendStatus(500)
    }
}


export async function getAllPlaylists(req, res)
{
    try
    {
        let playlists
        if(req.userId === parseInt(req.params.userId, 10))
        {
            playlists = await playlistServices.getAllFromDatabaseMe(req.userId)
        }
        else
            playlists = await playlistServices.getPlaylistFromUser(req.userId, req.params.userId)

        console.log(playlists)
        res.status(200).json(playlists)
    }
    catch(err)
    {
        res.sendStatus(500)
    }
}


export async function addSongToPlaylist(req, res)
{
    try
    {
        console.log("DODAJ PESMU")
        await playlistServices.insertSongIntoPlaylist(req.params.playlistId, req.params.songId)
    }
    catch(err)
    {
        //probao duplikat PK da se doda
        if(error.code === '23505')
        {
            return res.sendStatus(409)
        }
        res.sendStatus(500)
    }
    
}


export async function copyPlaylist(req, res)
{
    try
    {
        const success = await playlistServices.insertCopiedPlaylistIntoUser(req.userId, req.params.userId, req.params.playlistId)

        if(!success)
        {
            return res.sendStatus(404)
        }

        res.sendStatus(201)
    }
    catch(err)
    {
        res.sendStatus(500)
    }
}


export async function updatePictureOnPlaylist(req, res)
{
    try
    {
        //mozda moze u jedno se kombinuje ali fuck it
        await putPictureLocation(req.pictureId, req.uniqueFileName)
        await playlistServices.changePictureDatabase(req.pictureId)
        res.sendStatus(200)
    }
    catch(err)
    {
        res.sendStatus(500)
    }
}


export async function getContentsOfPlaylist(req, res) 
{

    try
    {

    }
    catch(err)
    {
        res.sendStatus(500)
    }
    
}