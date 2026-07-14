import sql from '../Config/databaseConnection.js'



export async function DatabaseInsertArray(songs)
{
    await sql`insert into songs ${sql(songs, `name`, `genre`, `location`, `albumid`, `orderinalbum`, `lyrics`)}`
}


export async function DatabaseInsertSingle(song)
{
    await sql`insert into songs (name, genre, location, albumid, orderinalbum, lyrics)
            values(${song.name}, ${song.genre}, ${song.location}, ${song.albumid}, ${1}, ${song.lyrics})`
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
                return songVoteLikeHappend
            })
}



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

/*
Uslovi da opstane: 
1.Mora do nekog predefinisanog vremena da predje prag inace se automatski brise (ne zauvek nego samo iz liste)
2.Ako dislikes predju 50% trenutnih lajkova onda se brise (zauvek se brise, ne moze se doda iliti glasa nazad)
Prag se odlucuje i zavisi od broj pesama i broj lajkova (sad mozda od poslednjeg dodatog ili generalno nmp)

score = (C * m + R * v) / (m + v)
C- global average rating  (total likes)/(total votes)
m- random ass broj tipa 10
V - (likes + dislikes)
R - like ratio (likes/likes+dislikes)
*/

export async function getDataForSimilarSongs(userId, sourceSongId) 
{
    
  
    // const recommendedSongs = await sql `select songs.id as "songId", songs.name as "songName", songs.location as "songLocation",
    //                                     albums.id as "albumId", albums.name as "albumName", pictures.location as "pictureLocation",
    //                                     users.id as "artistId", users.name as "artistName",  

    const totalLikesPerSong = await sql`select song_votes.recommended_song_id as "recommendedSongId", count(*) as "likes"
                                        from song_votes
                                        inner join similar_songs on similar_songs.recommended_song_id = song_votes.recommended_song_id

                                        where song_votes.source_song_id = ${sourceSongId} and 
                                        song_votes.vote = ${'like'} and 
                                        similar_songs.status = ${'active'}
                                        
                                        group by song_votes.recommended_song_id
                                        `

    const totalDislikesPerSong = await sql`select song_votes.recommended_song_id "recommendedSongId", count(*) as "dislikes"
                                        from song_votes
                                        inner join similar_songs on similar_songs.recommended_song_id = song_votes.recommended_song_id

                                        where song_votes.source_song_id = ${sourceSongId} and 
                                        song_votes.vote  = ${'dislike'} and
                                        similar_songs.status = ${'active'}

                                        group by recommended_song_id`


    const map = new Map();

    for (const like of totalLikesPerSong) 
    {
        map.set(like.recommendedSongId, {recommendedSongId: like.recommendedSongId, likes: parseInt(like.likes),dislikes: 0, score: 0})
    }

    for (const dislike of totalDislikesPerSong) 
    {
        if (!map.has(dislike.recommendedSongId)) 
            map.set(dislike.recommendedSongId, {recommendedSongId: dislike.recommendedSongId, likes: 0, dislikes: 0, score: 0})

        map.get(dislike.recommendedSongId).dislikes = parseInt(dislike.dislikes);
    }
    
    const m = 10 //kolko verujem pocetku
    const prior = 0.5 //pre nego sto se glasa kolko smatram da je dobra pesma 50% u ovom slucaju

    //numberOfVotes = likes + dislikes
    //ratioForSong = likes/(likes + dislikes)
    //score = (ratioForSong * numberOfVotes + prior*m)/ (numberOfVotes + m)
    const songsArray = [...map.values()];
    const banned = []
    const active = []
    for(const song of songsArray)
    {
        const numberOfVotes = song.likes + song.dislikes
        const ratioForSong = (numberOfVotes === 0? 0: song.likes / numberOfVotes)
        const dislikeRatio = (numberOfVotes === 0? 0 :song.dislikes/ numberOfVotes)

        if(dislikeRatio >= 0.6 && numberOfVotes >5)
            banned.push(song.recommendedSongId)
        else
        {
            song.score = (ratioForSong * numberOfVotes + prior*m)/ (numberOfVotes + m)
            active.push(song)
        }
    }
    

    if(banned.length > 0)
        await banSongsFromSimillar(banned)

    if(active.length === 0)
        return null

    active.sort((a, b)=> b.score - a.score)

    const songsId = active.map(s => s.recommendedSongId)
    return await getInfoAboutSongs(userId, songsId, sourceSongId)
    
}

// export async function getInfoAboutSongs(userId, songsId, sourceSongId) 
// {
//     //treba niz songsId samo a ne ova druga sranja
//     return await sql `select songs.id as "songId", songs.name as "songName", songs.location as "songLocation",
//                                       albums.id as "albumId", albums.name as "albumName", pictures.location as "pictureLocation",
//                                       users.id as "artistId", users.name as "artistName"
                                    
//                                       from albums inner join songs on albums.id = songs.albumid
//                                       inner join pictures on albums.pictureid = pictures.id
//                                       inner join users on albums.artistid = users.id
//                                       left join song_votes on song_votes.recommended_song_id = songs.id and
//                                                                 song_votes.source_song_id = ${sourceSongId} and
//                                                                 song_votes.userid = ${userId}

//                                       where songs.id in ${sql(songsId)} and 
//                                       albums.published = ${true} and
//                                       albums.removed = ${false} and 
//                                       users.banned = ${false} 
//                                       order by array_position(${songsId}, songs.id)
//                                       `    
// }

// export async function banSongsFromSimillar(songs)
// {
//     await sql `update similar_songs
//                 set status = 'banned'
//                 where recommended_song_id in ${sql(banned)}`
// }





// export async function searchSimilarSongs(userId, name)
// {
//          const gotSongs =  await sql`with ranked as (select songs.id, songs.name, songs.location as "songLocation", albums.id as "albumId",
//                                 albums.name as "albumName", users.id as "ownerId", users.name as "ownerName",
//                                 pictures.location as "pictureLocation", (songs.clicks + songs.saved) as "popularity",
//                                 case
//                                     when songs.name = ${name} then 0
//                                     else 1
//                                 end as "nameRank"

//                                 from songs 
//                                 inner join albums on songs.albumid = albums.id 
//                                 inner join pictures on albums.pictureid = pictures.id 
//                                 inner join users on albums.artistid = users.id


//                                 where songs.name ilike ${name + '%'} and 
//                                 albums.published = ${true} and 
//                                 albums.removed = ${false} and
//                                 albums.artistid <> ${userId} and
//                                 users.banned = ${false}
//                                 )
//                                 select * 
//                                 from ranked
//                                 order by
//                                 "nameRank" asc, popularity desc ,id asc
//                                 limit 10`

//         if(gotSongs.length === 0)
//             return null

//         const songIds = gotSongs.map(song=> song.id)
//         const voteState = await sql` select recommended_song_id, vote
//                                      from song_votes
//                                      where user_id = ${userId} and
//                                      recommended_song_id in ${sql(songIds)}`

//         const voteMap = new Map()

//         for (const v of voteState) 
//         {
//             voteMap.set(v.recommended_song_id, v.vote)
//         }                          
        
        
//         for (const song of gotSongs) 
//         {
//             const vote = voteMap.get(song.id)
//             song.liked = vote === 'like'
//             song.disliked = vote === 'dislike'
//         }


//     return gotSongs       
// }