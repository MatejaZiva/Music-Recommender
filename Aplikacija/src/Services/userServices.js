import postgres from 'postgres'
import sql from '../Config/databaseConnection.js'



export async function getUserFromDatabase(username,password)
{
        return await sql`select users.id, users.name, users.typeofuser, users.uniquetag, pictures.location 
           from users inner join pictures on users.pictureid = pictures.id
                        where username = ${username} and password = ${password}`                    
}
    

export async function putUserIntoDatabase(name,uniqueTag,typeOfUser,username,password)
{
    const defaultStartingPhoto = 1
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