import sql from '../Config/databaseConnection.js'



export async function DatabaseInsertArray(songs, albumId)
{
    await Promise.all(songs.map((song)=>  
            sql`insert into songs (name,genre,location,albumid)
            values(${song.name},${song.genre},${song.path},${albumId})`
        ))
}


export async function DatabaseInsertSingle(song, albumId)
{
    await sql`insert into songs (name,genre,location,albumid)
            values(${song.name},${song.genre},${song.path},${albumId})`
}


export async function checkForSongInDatabase(songId)
{
    return await sql`select id from songs where songid = ${songId}`
}



export async function getAudioPath(songId)
{
    return await sql`select location from songs
                    where songs.id = ${songId}`
}