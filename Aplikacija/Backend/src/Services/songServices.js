import sql from '../Config/databaseConnection.js'



export async function DatabaseInsertArray(songs)
{
    await sql`insert into songs ${sql(songs, `name`, `genre`, `location`, `albumid`, `orderinalbum`, `lyrics`)}`
}


export async function DatabaseInsertSingle(song, albumId)
{
    await sql`insert into songs (name, genre, location, albumid, orderinalbum, lyrics)
            values(${song.name}, ${song.genre}, ${song.location}, ${albumId}, ${1}, ${song.lyrics})`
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


export async function getCard(userId, songId) 
{
    return await sql `select songs.id, songs.name as "songName", pictures.location as "pictureLocation", albums.id as "albumId",
                            albums.name as "albumName", users.id as "ownerId", users.name, songs.lyrics
                            from songs
                            inner join albums on songs.albumid = albums.id
                            inner join pictures on pictures.id = albums.pictureid
                            inner join users on users.id = albums.artistid
                            where users.id = ${userId} and songs.id = ${songId}`
}




export async function checkIfSongLikedOrFavorited(userId, songId)
{
    return await sql `select (select added from user_liked_songs where userid = ${userId} and songid = ${songId}) as "songLiked",
                             (select ordersong from user_page_songs where userid = ${userId} ajd songid = ${songId} and removed = ${false}) as "songFavorited" 
                        `
}                        
