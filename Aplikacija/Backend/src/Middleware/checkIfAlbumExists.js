import sql from '../Config/databaseConnection.js'



export default async function checkIfAlbumExists(req, res, next)
{ 
    const [info] = await sql`select albums.id, albums.name, users.id as "ownerId", users.name as "ownerName", pictures.location as "pictureLocation" 
                        from albums inner join users on albums.artistid = users.id 
                        inner join pictures on pictures.id = albums.pictureid
                        where albums.id= ${req.params.albumId}`


    if(!info)
        return res.sendStatus(404)

    info.albumLiked = null
    info.albumFavorited = null
    
    if(req.typeOfUser === 'standard')
    {
        const [liked] = await sql `select added from user_liked_albums 
                        where userid = ${req.userId} and albumid = ${req.params.albumId}`
        if(liked)
            info.albumLiked = true
        else
            info.albumLiked = false

        const [favorited] = await sql `select albumid from user_page_albums 
                        where userid = ${req.userId} and albumid = ${req.params.albumId} and removed = ${false}`

         if(favorited)
            info.albumFavorited = true
        else
            info.albumFavorited = false           

    }

    req.albumInfo = info
    next()
}

