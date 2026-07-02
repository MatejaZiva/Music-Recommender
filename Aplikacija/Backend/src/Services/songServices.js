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
                            where songs.id = ${songId}`
}




export async function checkIfSongLikedOrFavorited(userId, songId)
{
    return await sql `select (select added from users_liked_songs where userid = ${userId} and songid = ${songId}) as "songLiked",
                             (select ordersong from user_page_songs where userid = ${userId} and songid = ${songId} and removed = ${false}) as "songFavorited" 
                        `
}                        


export async function insertSimilarSong(userId, sourceSongId, recommendedSongId)
{
    //provera dal postoji pesme obe?
   return await sql.begin(async (sql) => 
            {
                 await sql `insert into similar_songs (source_song_id, recommended_song_id)
                                    values(${sourceSongId}, ${recommendedSongId})
                                    on conflict (source_song_id, recommended_song_id) do nothing`   

                const songVoteLikeHappend = await sql `insert into song_votes (user_id, source_song_id, recommended_song_id, vote)
                                            values(${userId}, ${sourceSongId}, ${recommendedSongId}, 'like')
                                            on conflict (user_id, source_song_id, recommended_song_id) do update
                                            set vote = ${'like'} 
                                            returning user_id`
            })
}



// await sql `inset`    
    //ti glasas slucajevi: 1. nema je u bazi similar_songs, 2. ima je u similar_songs ali nema tvog glasa song_votes, 
    //3. ima tvog glasa ti si kliknuo opet da sklonis glas?

    //moze glasas YES, ako kliknes opet YES sklonio si svoj glas
    //moze glasas NO, ako kliknes opet No sklonio si svoj glas
    //NE MOZE GLASAS YES I NO samo jedno ili drugo

//vote type: like, dislike, abstain (nije ni jedno ni drugo i to isto cu brisem kada cistim bazu)
export async function insertVoteForSimilarity(userId, sourceSongId, recommendSongId, voteType)
{
    //Kad kliknes like - case 1: vec nije kliknuto i samo insert uradis; case 2: vec jeste kliknut zato povlacis like
    //case 3: dislike je kliknut prethodno, postavi se like a dislike se ugasi
        return await sql `insert into song_votes (user_id, source_song_id, recommended_song_id, vote)
                                select ${userId}, source_song_id, recommended_song_id, ${voteType}
                                from similar_songs
                                where source_song_id = ${sourceSongId} and recommended_song_id = ${recommendSongId}
                                on conflict (user_id, source_song_id, recommended_song_id) do update
                                set vote = case 
                                            when (${voteType} = 'like' and song_votes.vote = 'like') or
                                                  (${voteType} = 'dislike' and song_votes.vote = 'dislike')  
                                                then 'abstain'  
                                            else ${voteType}
                                end
                                returning (select vote from "oldData") as "lastVote", song_votes.vote  as "newVote"
                                `

}