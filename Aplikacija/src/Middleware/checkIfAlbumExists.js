import sql from '../Config/databaseConnection.js'



export default async function checkIfAlbumExists(req,res,next)
{ 
    const success = await sql`select id from albums where id=${req.params.albumId} and artistid=${req.userId} `

    if(success.length === 0)
        return res.sendStatus(404)

    next()
}

