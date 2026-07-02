import * as playlistServices from '../Services/playlistServices.js'
import putPictureLocation from '../Services/putPictureLocation.js'
import path from 'path'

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
        console.log(req.uniqueFileName)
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
            await playlistServices.changeNameInDatabase(req.params.playlistId,req.name)
        }
            
        if(req.query.visibility && req.typeOfUser === 'standard')
        {
            await playlistServices.changeVisibilityInDatabase(req.params.playlistId,req.query.visibility)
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
        console.log("DODAJ PESMU", req.params.songId, "u playlist", req.params.playlistId)
        await playlistServices.insertSongIntoPlaylist(req.params.playlistId, req.params.songId)
        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        //probao duplikat PK da se doda
        // if(err.code === '23505')
        // {
        //     return res.sendStatus(409)
        // }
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
        console.log(err)
        res.sendStatus(500)
    }
}


export async function updatePictureOnPlaylist(req, res)
{
    try
    {
        //mozda moze u jedno se kombinuje ali fuck it
        await putPictureLocation(req.pictureId, req.uniqueFileName)
        await playlistServices.changePictureDatabase(req.params.playlistId, req.pictureId)
        res.sendStatus(205)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function getContentsOfPlaylist(req, res) 
{

    try
    {
        const songsInPlaylist = await playlistServices.getContentOfPlaylist(req.params.playlistId)

        res.status(200).json({
            header: req.playlistHeader,
            songs: songsInPlaylist
        })
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
    
}


export async function RemoveSongsFromPlaylist(req, res) 
{
    if(!req.body || !req.body.songs)
        return res.sendStatus(400)

    try
    {
        console.log("Brisem pesmu iz playlist")
        const deleteSuccess = await playlistServices.deleteSongFromPlaylist(req.params.playlistId, req.body.songs)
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
        await playlistServices.deletePlaylistDatabase(req.userId, req.params.playlistId)
        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
    
}


export async function changeOrderOfSongs(req, res)
{
    if(!req.body || !req.body.newOrder)
        return res.sendStatus(400)
    try
    {
        await playlistServices.changeOrderInDatabase(req.params.playlistId, req.body.newOrder)
        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}