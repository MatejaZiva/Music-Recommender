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


    return await sql `with savedinc as (update songs set saved = saved + 3 where songid = ${songId} returning id)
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


export async function getAllLikedSongs(userId)
{
    return await sql `select songs.id, songs.name, pictures.location as "pictureLocation"
                    from user_liked_songs 
                    inner join songs on user_liked_songs.songid = songs.id 
                    inner join albums on albums.id = songs.albumid
                    inner join pictures on pictures.id = albums.pictureid
                    where user_liked_songs.userid = ${userId}
                    order by user_liked_songs.added desc`
}