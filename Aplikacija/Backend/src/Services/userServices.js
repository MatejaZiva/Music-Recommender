import postgres from 'postgres'
import sql from '../Config/databaseConnection.js'
import crypto from 'crypto'



export async function unbanUser(userId)
{
    await sql`update users 
                set banned = ${false}, banduration = ${0}
                where id = ${userId}`
}

export async function getUserFromDatabase(username,password)
{
        return await sql`select users.id, users.name, users.typeofuser, users.uniquetag, pictures.location as "pictureLocation",
                        users.banned, users.banduration as "banDuration"
                        from users 
                        inner join pictures on users.pictureid = pictures.id
                        where username = ${username} and 
                        password = ${password} and
                        verified = ${true} and
                        removed = ${false}`                    
}
    

export async function confirmCodeDB(code, username, verificationType)
{
   return await sql.begin(async (sql)=>
        {

            let userId = 0
            if(verificationType === 'registration')
            {
                console.log("registracija")
                const result = await sql `update users
                    set verified = ${true}
                    from verification_codes
                    where users.id = verification_codes.userid and
                    users.username = ${username} and 
                    users.verified = ${false} and
                    users.removed = ${false} and
                    users.banned = ${false} and
                    verification_codes.code = ${code} and
                    verification_codes.codetype = ${verificationType} and
                    verification_codes.ttl > ${Date.now()} 
                    returning users.id`

                    userId = result[0]?.id
            }
            else if( verificationType === 'reset')
            {
                const result = await sql `update users
                    set verified = ${true}
                    from verification_codes
                    where users.id = verification_codes.userid and
                    users.username = ${username} and 
                    users.verified = ${true} and
                    users.removed = ${false} and
                    users.banned = ${false} and
                    verification_codes.code = ${code} and
                    verification_codes.codetype = ${verificationType} and
                    verification_codes.ttl > ${Date.now()} 
                    returning users.id`

                userId = result[0]?.id
            }
            else
                return
            
                console.log("Vracen user:", userId)

            if(!userId)
                return 0

            await sql `delete from verification_codes
                    where userid = ${userId}`

            return 1
        })
}


function generateUniqueTag()
{
    const bytes = crypto.randomBytes(6)
    let tag = ""

    for(let i=0; i<6 ;i++)
    {
        tag += (bytes[i]%10).toString()
    }
    return tag
}


export async function putUserIntoDatabase(name,typeOfUser,username,password)
{
    const defaultStartingPhoto = 1

    const uniqueTag = generateUniqueTag()
    return await sql`insert into users (name,typeofuser,username,password,pictureid,uniquetag) 
            values (${name}, ${typeOfUser}, ${username}, ${password},${defaultStartingPhoto},${uniqueTag})
             returning id, username`
}


export async function changeName(userId,newName)
{
    await sql`update users 
        set name=${newName}
        where id=${userId}`
}


export async function changePicture(userId,newPictureId)
{

    await sql.begin(async (sql) =>
        {
            const [oldPictureId] = await sql`select pictureid from users where id = ${userId}`

            await sql`update users
                set pictureid=${newPictureId}
                where id=${userId}`

            await sql` update pictures 
                        set confirm = ${false}
                        where id = ${oldPictureId.pictureid}`
    })
}


export async function changePassword(userId, oldPassword, newPassword)
{
    return await sql`update users
                set password=${newPassword}
                where id=${userId} and password = ${oldPassword}
                returning id`
}


export async function forgotPasswordChange(username, newPassword, code) 
{
    return await sql.begin(async (sql)=>
        {

            const [userId] = await sql`select verification_codes.userid
                            from verification_codes
                            inner join users on verification_codes.userid = users.id
                            where users.username = ${username} and
                            verification_codes.code = ${code} and
                            verification_codes.codetype = ${'reset'} and
                            verification_codes.ttl > ${Date.now()} and
                            users.banned = ${false} and
                            users.removed = ${false}`
            if(!userId)
                return 0

            const [change] = await sql`update users
                    set password=${newPassword}
                    where id=${userId.userid} and password <> ${newPassword}
                    returning id`

            if(!change)
                return 0 

            return 1
        })

}




export async function getIdFromUsername(username) 
{
    return await sql `select id from users where username = ${username}`     
}


export async function checkPassword(password)
{
    return await sql`select id from users where password=${password}`
}


export async function getUserForFriendWebSocket(userId)
{
    return await sql`select users.id, users.name, pictures.location as "pictureLocation"
       from users inner join pictures on users.pictureid = pictures.id
                    where users.id = ${userId}`                    
}   


export async function getUserInfoForNotifications(userId)
{
    return await sql`select users.id, users.name, pictures.location as "pictureLocation" 
                    from users 
                    inner join pictures on users.pictureid = pictures.id
                    where users.id = ${userId}`                    
}   


export async function insertLikedSong(userId, songId)
{
        //resi ovo jer kao ako oce opet lajkuje (cisto proveri to radi on conflict i da ne uradis uvek update saved i nesto nece radi idk)
        return await sql `with savedinc as (update songs set saved = saved + 3 where id = ${songId} returning id)
                        insert into users_liked_songs (songid, userid, added)
                        select savedinc.id, ${userId} , ${Date.now()}
                        from savedinc
                        returning songid`
}


export async function deleteLikedSong(userId, songId)
{
    await sql`delete from users_liked_songs
        where userid = ${userId} and songid = ${songId}`
}


export async function checkLikedSong(userId, songId) 
{
    return await sql`select id from users_liked_songs where userid = ${userId} and songid = ${songId}`
}


export async function allLikedSongs(userId)
{
    //dodao da sad ako se obrisu pesme da se ne pokazuju ovde
    return await sql `select songs.id, songs.name, pictures.location as "pictureLocation", 
                    users.name as "artist", users.id as "artistId", albums.id as "albumId"
                    from users_liked_songs 
                    inner join songs on users_liked_songs.songid = songs.id 
                    inner join albums on albums.id = songs.albumid
                    inner join users on users.id = albums.artistid
                    inner join pictures on pictures.id = albums.pictureid
                    where users_liked_songs.userid = ${userId} and
                    songs.removed = ${false}
                    order by users_liked_songs.added desc`
}


export async function getTypeOfUser(userId)
{
    return await sql `select typeofuser as "type" from users where id = ${userId}`
}


export async function getInfoIfBanned(userId)
{
    return await sql `select banned, banDuration from users 
                            where id = ${userId}`
    
}

export async function getStandardUserPage(sourceUserId, destUserId)
{
    return await sql.begin(async(sql)=>
        {
            const [userInfo] = await sql `select users.id, users.name, users.uniquetag, users.description, pictures.location as "pictureLocation",
                                            (select friendstatus from friendships where (sourceuserid = ${destUserId} and destuserid = ${sourceUserId}) or
                                            (sourceuserid = ${sourceUserId} and destuserid = ${destUserId})) as "friendStatus"
                                        from users 
                                        inner join pictures on users.pictureid = pictures.id
                                        where users.id = ${sourceUserId}`


          

            if(!userInfo)
                return null

            userInfo.didISendIt = null
            if(userInfo.friendStatus && userInfo.friendStatus === 'pending')
              {
                  const [request] = await sql `select sourceuserid 
                                        from friendships where (sourceuserid = ${destUserId} and destuserid = ${sourceUserId} and friendstatus = 'pending')`
                    if(request)
                        userInfo.didISendIt = true
                    else
                        userInfo.didISendIt = false
              }

              

            const playlists = await sql`select playlists.id, playlists.name, playlists.visibility, pictures.location as "pictureLocation"
                                        from playlists 
                                        inner join pictures on playlists.pictureid = pictures.id
                                        where playlists.userid = ${sourceUserId} and 
                                        playlists.removed = ${false} and 
                                        (playlists.userid = ${destUserId} or
                                        (playlists.visibility = 'public' or
                                            (playlists.visibility = 'friend' and
                                            exists (select 1 from friendships where ( (sourceuserid = ${destUserId} and destuserid = ${sourceUserId}) or
                                                                        (sourceuserid = ${sourceUserId} and destuserid = ${destUserId}) ) and
                                                                        friendstatus = 'accepted' ) ) ) )
                                        order by playlists.name asc, playlists.id desc`


            
            const albumsPage = await sql `select albums.id, albums.name, pictures.location as "pictureLocation"
                                            from user_page_albums 
                                            inner join albums on user_page_albums.albumid = albums.id
                                            inner join pictures on albums.pictureid = pictures.id
                                            where user_page_albums.userid = ${sourceUserId} and 
                                            albums.removed = ${false} and
                                            user_page_albums.removed = ${false}
                                            order by user_page_albums.orderalbum asc
                                            `


            const songsPage = await sql `select songs.id, songs.name, pictures.location as "pictureLocation"
                                        from user_page_songs
                                        inner join songs on user_page_songs.songid = songs.id
                                        inner join albums on songs.albumid = albums.id
                                        inner join pictures on albums.pictureid = pictures.id
                                        where user_page_songs.userid = ${sourceUserId} and
                                        albums.removed = ${false} and
                                        user_page_songs.removed = ${false}
                                        order by user_page_songs.ordersong asc`

            
            return {userInfo: userInfo, playlists: playlists, albumsPage: albumsPage, songsPage: songsPage}
        })
}


export async function postSongToUserPage(userId, songId)
{
    //provera remove
    return await sql ` insert into user_page_songs (userid, songid, ordersong)
                             select ${userId}, ${songId}, (select coalesce(max(ordersong), 0) + 1 from user_page_songs where userid = ${userId})
                             from songs 
                             where (select count(*) from user_page_songs where userid = ${userId} and removed = ${false}) < 4 and
                             songs.id = ${songId}
                             on conflict (userid, songid) do update
                             set removed = ${false}, removedate = null,
                             ordersong = (select coalesce(max(ordersong), 0) + 1 from user_page_songs where userid = ${userId} )
                             where user_page_songs.removed = ${true}
                             returning songid`
            
}


export async function postAlbumToUserPage(userId, albumId)
{
     return await sql ` insert into user_page_albums (userid, albumid, orderalbum)
                             select ${userId}, ${albumId}, (select coalesce(max(orderalbum), 0) + 1 from user_page_albums where userid = ${userId})
                             from albums 
                             where (select count(*) from user_page_albums where userid = ${userId} and removed = ${false}) < 4 and
                             albums.id = ${albumId} and albums.removed = ${false}
                             on conflict (userid, albumid) do update
                             set removed = ${false}, removedate = null,
                             orderalbum = (select coalesce(max(orderalbum), 0) + 1 from user_page_albums where userid = ${userId} )
                             where user_page_albums.removed = ${true}
                             returning albumid`
}


export async function getArtistPage(userId, artistId)
{

   return await sql.begin(async (sql) =>
        {

            const [artistInfo] = await sql `select users.id, users.name, users.description, users.uniquetag, pictures.location as "pictureLocation"
                                    from users inner join pictures on users.pictureid = pictures.id
                                    where users.id = ${artistId}`

            if(!artistInfo)
                return null

            const albums = await sql `select albums.id, albums.name, pictures.location as "pictureLocation", (albums.clicks + albums.saved) as "popularity"
                                from albums
                                inner join users on albums.artistid = users.id
                                inner join pictures on pictures.id = albums.pictureid
                                where users.id = ${artistId} and
                                albums.removed = ${false}
                                order by (albums.clicks + albums.saved) desc, albums.id asc`
            
            const songs = await sql `select songs.id, songs.name, pictures.location as "pictureLocation", (songs.clicks + songs.saved) as "popularity",
                                albums.id as "albumId"
                                from songs 
                                inner join albums on albums.id = songs.albumid
                                inner join pictures on pictures.id = albums.pictureid
                                where albums.artistid = ${artistId}  and
                                songs.removed = ${false} and
                                albums.removed = ${false}
                                order by (songs.clicks + songs.saved) desc, songs.id asc
                                limit 10`


            const [numberOfFollowers] = await sql `select count(*) as "followers" from artist_followers where artistid = ${artistId}`

            if(!numberOfFollowers)
                numberOfFollowers = 0

            const isFollowing = await sql `select artistid from artist_followers where artistid = ${artistId} and userid = ${userId}`

            let following = true
            if(isFollowing.length === 0)
                following = false


            return {artistInfo: artistInfo, albums: albums, songs: songs, numberOfFollowers: parseInt(numberOfFollowers.followers), isFollowing: following}
        })
}


export async function deleteSongFromPage(userId, songId)
{
    await sql.begin(async(sql)=>
            {
                const [deletedOrder] = await sql `update user_page_songs 
                                        set removed = ${true}, removedate = ${Date.now() + 1000 * 60* 60* 24 * 7}
                                        where userid = ${userId} and 
                                        songid = ${songId}
                                        returning ordersong`

                if(!deletedOrder)
                    return

                await sql `update user_page_songs 
                            set ordersong = ordersong - 1
                            where ordersong > ${deletedOrder.ordersong} and 
                            userid = ${userId} `
            })

}


export async function deleteAlbumFromPage(userId, albumId)
{
    await sql.begin(async(sql)=>
            {
                const [deletedOrder] = await sql `update user_page_albums 
                                        set removed = ${true}, removedate = ${Date.now() + 1000 * 60* 60* 24 * 7}
                                        where userid = ${userId} and 
                                        albumid = ${albumId}
                                        returning orderalbum`
                if(!deletedOrder)
                    return

                await sql `update user_page_albums 
                            set orderalbum = orderalbum - 1
                            where orderalbum > ${deletedOrder.orderalbum} and 
                            userid = ${userId} `
            })
            
}


export async function changeDescription(userId, description)
{
    await sql `update users 
                set description = ${description}
                where id = ${userId}`
}


export async function insertLikedAlbum(userId, albumId)
{
    return await sql `with "insertLiked" as (insert into user_liked_albums (userid, albumid, added)
                                            select ${userId}, id, ${Date.now()}
                                            from albums
                                            where id = ${albumId}
                                            on conflict (userid, albumid) do nothing
                                            returning albumid)
                        update albums
                        set saved = saved + 3
                        where id = (select albumid from "insertLiked")
                        returning id`
}


export async function removeLikedAlbum(userId, albumId)
{
    return await sql `delete from user_liked_albums  
                where userid = ${userId} and albumid = ${albumId}`
}


export async function allLikedAlbums(userId) 
{
       return await sql `select albums.id, albums.name, pictures.location as "pictureLocation"
                    from user_liked_albums 
                    inner join albums on user_liked_albums.albumid = albums.id 
                    inner join pictures on pictures.id = albums.pictureid
                    where user_liked_albums.userid = ${userId}
                    order by user_liked_albums.added desc`   
}