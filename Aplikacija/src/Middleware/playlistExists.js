import sql from '../Config/databaseConnection.js'


export async function playlistExists(req,res,next)
{

    if(req.typeOfUser === 'admin')
    {
        res.sendStatus(403)
        return
    }
    
    let playlist
    try
    {
        playlist = await sql`select id from playlists where id=${req.params.id} and userid=${req.userId}`
    }
    catch(err)
    {
        res.status(500).send("Something went wrong in the database: "+err)
        return
    }
    
    if(playlist.length === 0)
    {
        res.status(404)
        res.send("This playlist doesnt exist")
        return
    }

    // req.playlist = playlist[0]
    next()
}