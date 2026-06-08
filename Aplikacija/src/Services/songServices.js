import sql from '../Config/databaseConnection.js'



export async function DatabaseInsert(songs, albumId)
{
    // console.log(songs,path,genre,albumId)
    await Promise.all(songs.map((song)=>    
            sql`insert into songs (name,genre,location,albumid)
            values(${song.name},${song.genre},${song.path},${albumId})`
        ))
}


export async function checkForSongInDatabase(songId)
{
    return await sql`select id from songs where songid = ${songId}`
}