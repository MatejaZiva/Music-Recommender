import sql from '../Config/databaseConnection.js'


export default async function playlistExists(req,res,next)
{

    if(req.typeOfUser === 'administrator')
    {
        res.sendStatus(403)
        return
    }
    try
    {
        const playlist = await sql`select id from playlists where id=${req.params.playlistId} and 
                                                                userid=${req.userId} and
                                                                removed = ${false}`
        if(playlist.length === 0)
        {
           return res.sendStatus(404)
        }
    }
    catch(err)
    {
        console.log(err)
        res.status(500).send("Something went wrong in the database: "+err)
        return
    }
    

    // req.playlist = playlist[0]
    next()
}