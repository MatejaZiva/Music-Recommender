import sql from '../Config/databaseConnection.js'



export default async function checkIfAlbumExists(req,res,next)
{ 
    const [info] = await sql`select albums.id, albums.name, users.id as "ownerId", users.name as "ownerName" 
                        from albums inner join users on albums.artistid = users.id 
                        inner join pictures on pictures.id = albums.pictureid
                        where albums.id=${req.params.albumId} and albums.artistid=${req.userId} `

    if(!info)
        return res.sendStatus(404)

    req.albumInfo = info
    next()
}

