import * as playlistServices from '../Services/playlistServices.js'


//prvo mora upload slike pa tek onda ostalo
//playlist ima name,visibility, slikuID,userID
export async function createEmptyPlaylist(req,res)
{   
    console.log(req.body.name,req.body.visibility,req.body.userId)
        //provera ako je ulogovan i dal je standard ili artist posto nece damo administratoru da to radi
    // let pictureId  
    
    //visibility default je private
    try
    {
        await playlistServices.makeInDatabase(req.name, req.body.visibility, req.userId)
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
        if(req.body.name)
        {

            await playlistServices.changeNameInDatabase(req.params.playlistId,req.body.name)
        }
            
        if(req.body.visibility)
        {
            await playlistServices.changeVisibilityInDatabase(req.params.playlistId,req.body.visibility)
        }
                
        if(req.body.pictureId)
        {
            await playlistServices.changePictureDatabase(req.params.playlistId,req.body.pictureId)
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



export async function getAllPlaylistsOther(req, res)
{
    try
    {
        let playlists
        if(req.userId === req.params.userId)
        {
            playlists = await playlistServices.getAllPlaylistsMe(req.params.userId)
        }
        else
            playlists = await playlistServices.getPlaylistFromUser(req.params.userId)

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

        if(success)
        {
            return res.sendStatus(500)
        }

        res.sendStatus(201)
    }
    catch(err)
    {
        res.sendStatus(500)
    }


}