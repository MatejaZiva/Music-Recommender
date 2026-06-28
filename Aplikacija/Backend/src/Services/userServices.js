import postgres from 'postgres'
import sql from '../Config/databaseConnection.js'
import crypto from 'crypto'


export async function getUserFromDatabase(username,password)
{
        return await sql`select users.id, users.name, users.typeofuser, users.uniquetag, pictures.location as "pictureLocation"
           from users inner join pictures on users.pictureid = pictures.id
                        where username = ${username} and password = ${password}`                    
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
    console.log(name,uniqueTag,typeOfUser,username,password)
    await sql`insert into users (name,typeofuser,username,password,pictureid,uniquetag) 
            values (${name}, ${typeOfUser}, ${username}, ${password},${defaultStartingPhoto},${uniqueTag})
            returning id`
}


export async function changeName(userId,newName)
{
    await sql`update users 
        set name=${newName}
        where id=${userId}`
}


export async function changePicture(userId,newPictureId)
{
    await sql`update users
        set pictureid=${newPictureId}
        where id=${userId}`
}


export async function changePassword(userId,newPassword)
{
    await sql`update users
        set password=${newPassword}
        where id=${userId}`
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


export async function insertLikedSong(userId, songId)
{

    return await sql `with savedinc as (update songs set saved = saved + 3 where id = ${songId} returning id)
                    insert into users_liked_songs (songid, userid, added)
                    select id, ${userId} ,${Date.now()}
                    from savedinc
                    returning id`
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
    return await sql `select songs.id, songs.name, pictures.location as "pictureLocation"
                    from users_liked_songs 
                    inner join songs on users_liked_songs.songid = songs.id 
                    inner join albums on albums.id = songs.albumid
                    inner join pictures on pictures.id = albums.pictureid
                    where users_liked_songs.userid = ${userId}
                    order by users_liked_songs.added desc`
}


export async function getTypeOfUser(userId)
{
    return await sql `select typeofuser as "type" from users where id = ${userId}`
}


export async function getStandardUserPage(userId)
{
    return await sql.begin(async(sql)=>
        {
            



        })
}


export async function getArtistPage(userId, typeOfUser, artistId)
{

    //lista njegovih albuma soritrani po popularnosti, njegov top 10 pesma, njegov opis, njegova slika, slike albuma i pesama
    //  broj pratioca, dal ga pratis ako si standardUser

    //id albuma, naziv albuma, slika albuma,=
    //id pesma, naziv pesma, slika pesma, view count pesma 

    // let artistInfo, albums, songs,numberOfFollowers,isFollowing
   return await sql.begin( async (sql) =>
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
                                where users.id = ${artistId}
                                order by (albums.clicks + albums.saved) desc, albums.id asc`
            
            const songs = await sql `select songs.id, songs.name, pictures.location as "pictureLocation", (songs.clicks + songs.saved) as "popularity"
                                from songs 
                                inner join albums on albums.id = songs.albumid
                                inner join pictures on pictures.id = albums.pictureid
                                where albums.artistid = ${artistId} 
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