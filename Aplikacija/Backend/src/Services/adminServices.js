import sql from '../Config/databaseConnection.js'
import crypto from 'crypto'
import hashFunction from '../Config/hashFunction.js'


export async function createAdminDatabase(username, password) 
{
    await sql`insert into users values(${crypto.randomBytes(10).toString('hex')}, 'administrator', ${username}, ${hashFunction(password)},${1}, ${'000000'} )`   
}


export async function banUserDatabase(userId, period)
{
    await sql `update users
                set banned = ${true}, banduration = ${Date.now() + period}
                where id = ${userId}`
}


export async function removeComment(commentId)
{
    await sql `update comments
                set removed = ${true}, removedate = ${Date.now() + 1000 * 60* 60* 24 * 7}
                where id = ${commentId}`

}


export async function removeAlbum(albumId)
{
    await sql `update albums 
                set removed = ${true}, removedate = ${Date.now() + 1000 * 60* 60* 24 * 7}
                where id = ${albumId}`
}


export async function removePlaylist(playlistId)
{
    await sql `update playlists 
                set removed = ${true}, removedate = ${Date.now() + 1000 * 60* 60* 24 * 7}
                where id = ${playlistId}`  
}