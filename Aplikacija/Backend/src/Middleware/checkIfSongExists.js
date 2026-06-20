import sql from '../Config/databaseConnection.js'

export default async function checkIfSongExists(req,res,next)
{
    try
    {

        const song = await sql `select id from songs
        where id = ${req.params.songId}`
        
        if(song.length === 0)
        {
            return res.sendStatus(404)
        }

        next()
    }
    catch(err)
    {
        return res.sendStatus(500)
    }

}