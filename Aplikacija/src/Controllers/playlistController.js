import * as playlistServices from '../Services/playlistServices.js'


//prvo mora upload slike pa tek onda ostalo
//playlist ima name,visibility, slikuID,userID
export async function createEmptyPlaylist(req,res)
{   
    console.log(req.body.name,req.body.visibility,req.body.userId)
        //provera ako je ulogovan i dal je standard ili artist posto nece damo administratoru da to radi
    // let pictureId  
    
    //visibility default je private
    let condition = await playlistServices.makeInDatabase(req.body.name,req.body.visibility,req.userId)

    if(condition)
    {
        res.status(201)
    }
    else
    {
        res.status(500)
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
            await playlistServices.changeNameInDatabase(req.body.id,req.body.name)
        }
            
        if(req.body.visibility)
        {
            await playlistServices.changeVisibilityInDatabase(req.body.id,req.body.visibility)
        }
                
        if(req.body.pictureId)
        {
            await playlistServices.changePictureDatabase(req.body.id,req.body.pictureId)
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
    let playlist 
    try
    {
        playlist = await playlistServices.getSingleFromDatabase(req.params.id)
    }
    catch(err)
    {
        res.sendStatus(500)
        return
    }

    if(playlist.length === 0)
    {
        res.sendStatus(404)
    }
    else
    {
        res.json(playlist[0])
    }
}


export async function getAllPlaylistsMe(req,res)
{
    let playlists
    try
    {
       playlists = await playlistServices.getAllFromDatabaseMe(req.userId)
    }
    catch(err)
    {
        return res.sendStatus(500)
    }

    res.status(200).json(playlists)
}
