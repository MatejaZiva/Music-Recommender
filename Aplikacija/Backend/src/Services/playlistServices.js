import sql from '../Config/databaseConnection.js'


export async function makeInDatabase(name,visibility,userId,pictureId)
{
    try
    {
        //treba dodas sliku
        await sql`insert into playlists(name,visibility,userid)
        values (${name},${visibility},${userId})`
        return true
    }
    catch(err)
    {
        console.log(err)
        return false
    }
}


export async function getSingleFromDatabase(playlistId)
{
    return await sql`select * from playlists where id=${playlistId}`
}


export async function changeNameInDatabase(id,name)
{
    return await sql`update playlists 
        set name = ${name}
        where id= ${id}`
}


export async function changeVisibilityInDatabase(playlistId,visibility)
{
    await sql`update playlists
    set visibility = ${visibility}
    where id = ${playlistId}`
}


export async function changePictureDatabase(playlistId,pictureId)
{
    await sql`update playlists
            set pictureId = ${pictureId}
            where id = ${playlistId}`
}


export async function getAllFromDatabaseMe(userId)
{
    return await sql`select playlists.id, playlists.name, playlists.visibility, pictures.location as "pictureLocation"
            from playlists inner join pictures on
            playlists.pictureid = pictures.id 
            where playlists.userid = ${userId}`
}


export async function getPlaylistFromUser(userId)
{

    return await sql `select playlists.id, playlists.name, pictures.location as "pictureLocation"
                    from playlists inner join pictures on playlists.pictureid = pictures.id
                    where playlists.userid = ${userId} and visibility <> 'private'`
}


export async function insertSongIntoPlaylist(playlistId, songId)
{
    await sql `insert into songs_in_playlists(songid, playlistid)
                values(${songId},${playlistId})`
}


export async function insertCopiedPlaylistIntoUser(userDestId, userSourceId, playlistId)
{

     const [playlist] = await sql`insert into playlists (name, pictureid, userid)
                select name, pictureid, ${userDestId} from playlists
                where playlistid = ${playlistId} and userid = ${userSourceId}
                returning playlistid`

    if(!playlist)
        return 0

    const newPlaylistId = playlist.playlistid
     await sql`insert into songs_in_playlists (songid, playlistid)
                select songid, ${newPlaylistId} from songs_in_playlists
                where playlistid = ${playlistId}`

    return 1

}