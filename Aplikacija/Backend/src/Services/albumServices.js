import sql from '../Config/databaseConnection.js'



export async function insertAlbumIntoDatabase(name,artistId,pictureId)
{
   const [result] = await sql`insert into albums (name, pictureid, artistid, createdat)
        values(${name}, ${pictureId}, ${artistId}, ${Date.now()})
        returning id`

    return result.id
}


export async function changePublishStatusDatabase(artistId, albumId)
{
    return await sql`with pub as (update albums 
            set published=${true}
            where artistid=${artistId} and id=${albumId} and published=${false}
            and exists (select 1 from songs where songs.albumid = ${albumId})
            returning id)
            select count(*) as "songCount"
            from songs inner join pub on songs.albumid = pub.id `
}


export async function getAllAlbumsFromArtist(artistId)
{
    return await sql `select albums.id, albums.name, pictures.location as "pictureLocation", (albums.clicks + albums.saved) as "popularity"
        from albums inner join pictures on albums.pictureid = pictures.id
        where artistid = ${artistId} and published = ${true}
        order by (albums.clicks + albums.saved) desc, albums.id asc`
}


export async function getSongsFromAlbum(albumId)
{

    return await sql `with clicksinc as (update albums set clicks = clicks + 1 
                        where id = ${albumId} and published = ${true} and removed = ${false} returning id) 
                        select songs.id, songs.name
                        from clicksinc
                        inner join albums on clicksinc.id = albums.id
                        inner join songs on albums.id = songs.albumid
                        inner join pictures on albums.pictureid = pictures.id
                        inner join users on users.id = albums.artistid
                        where albums.published = ${true} and albums.removed = ${false}`
        
}


export async function getAlbumAndArtistInfo(userId, albumId)
{
    return await sql`select users.id as "artistId", users.name as "artistName", pictures.location as "pictureLocation", albums.name as "albumName", albums.id as "albumId"
                from albums inner join users on albums.artistid = users.id
                inner join pictures on pictures.id = albums.pictureid
                where users.id = ${userId} and albums.id = ${albumId}`
}


export async function deleteAlbum(userId, albumId) 
{
    await sql.begin(async (sql)=>
            {
                const removeDate = Date.now() + 1000 * 60* 60* 24 * 7
            
            const [oldPictureId] = await sql`update albums
                        set removed = ${true}, removedate = ${removeDate}
                        where id = ${albumId} and artistid = ${userId} and published = ${true} and removed = ${false}
                        returning pictureid`
            
                const songS =await sql`update songs
                        set removed = ${true}, removedate = ${removeDate}
                        where albumid = ${albumId}
                        returning id`

                const sl = await sql `update pictures
                        set confirm = ${false}
                        where id = ${oldPictureId.pictureid}
                        returning id`
            console.log("Pesme", songS)
            console.log("slike",sl)
            })    

}