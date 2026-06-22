import sql from '../Config/databaseConnection.js'





export async function insertAlbumIntoDatabase(name,artistId,pictureId)
{
    console.log("OStALO:",name,pictureId,artistId)
   const result = await sql`insert into albums (name,pictureid,artistid)
        values(${name},${pictureId},${artistId})
        returning id`

    return result[0].id
}


export async function changePublishStatusDatabase(artistId, albumId)
{
    return await sql`update albums 
            set published=${true}
            where artistid=${artistId} and id=${albumId} and published=${false}
            returning id`
}


export async function getAllAlbumsFromArtist(artistId)
{
    return await sql `select  albums.id, albums.name, pictures.location as "pictureLocation"
        from albums inner join pictures on albums.pictureid = pictures.id
        where artistid = ${artistId}`
}


export async function getSongsFromAlbum(albumId)
{
    return await sql`select name, genre, location as "songLocation"
                    from songs 
                    where albumid = ${albumId}`
}