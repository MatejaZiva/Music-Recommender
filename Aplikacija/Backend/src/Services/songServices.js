import sql from '../Config/databaseConnection.js'



export async function DatabaseInsertArray(songs, albumId)
{
    await Promise.all(songs.map((song, i)=>  
            sql`insert into songs (name, genre, location, albumid, orderinalbum)
            values(${song.name}, ${song.genre}, ${song.path}, ${albumId}, ${i + 1})`
        ))
}


export async function DatabaseInsertSingle(song, albumId)
{
    await sql`insert into songs (name, genre, location, albumid, orderinalbum)
            values(${song.name}, ${song.genre}, ${song.path}, ${albumId}, ${1})`
}


export async function checkForSongInDatabase(songId)
{
    return await sql`select id from songs where songid = ${songId}`
}



export async function getAudioPath(songId)
{
    return await sql`with clicksadded as (update songs set clicks = clicks + 1 where id = ${songId} returning location)
                    select location from clicksadded`
}