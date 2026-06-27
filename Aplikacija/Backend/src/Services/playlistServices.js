import sql from '../Config/databaseConnection.js'
import fs from 'fs/promises'
import { staticDirPath } from '../Config/pathsForUploading.js'
import path from 'path'
import { error } from 'console'
import { asyncWrapProviders } from 'async_hooks'


export async function makeInDatabase(name, pictureId, visibility,userId)
{
    try
    {
        await sql`insert into playlists(name, pictureId, visibility,userid)
        values (${name},${pictureId},${visibility}, ${userId})`
    }
    catch(err)
    {
        console.log(err)
    }
}


export async function getSingleFromDatabase(playlistId)
{
    return await sql`select * from playlists where id=${playlistId}`
}


export async function changeNameInDatabase(id,name)
{
    return await sql`update playlists 
        set name = ${name}
        where id= ${id}`
}


export async function changeVisibilityInDatabase(playlistId,visibility)
{
    await sql`update playlists
    set visibility = ${visibility}
    where id = ${playlistId}`
}


export async function changePictureDatabase(playlistId,pictureId)
{
    await sql`update playlists
            set pictureId = ${pictureId}
            where id = ${playlistId}`
}


export async function getAllFromDatabaseMe(userId)
{
    return await sql`select playlists.id, playlists.name, playlists.userid as "owner", playlists.visibility, pictures.location as "pictureLocation"
            from playlists inner join pictures on
            playlists.pictureid = pictures.id 
            where playlists.userid = ${userId} and playlists.removed = ${false}
            order by playlists.name asc, playlists.id desc`
}


export async function getPlaylistFromUser(destUserId, sourceUserId)
{

    return await sql `select playlists.id, playlists.name, playlists.userid as "owner", playlists.visibility, pictures.location as "pictureLocation"
                    from playlists inner join pictures on playlists.pictureid = pictures.id
                    where playlists.userid = ${sourceUserId} and (visibility = 'public' or (visibility = 'friend' and
                    playlists.removed = ${false} and 
                    exists (select 1 from friendships where ( (sourceuserid = ${destUserId} and destuserid = ${sourceUserId}) or
                                                    (sourceuserid = ${sourceUserId} and destuserid = ${destUserId}) ) and
                                                    friendstatus = 'accepted' ) ) ) 
                    order by playlists.name asc, playlists.id desc`
}


export async function insertSongIntoPlaylist(playlistId, songId)
{
    //stavio returning 1 zato sto postgre ako je CTE ovo sa with ne vrati nist (prazno) on ne izvrsava ostalo
    await sql `with savedinc as (update songs set saved = saved + 3 where id = ${songId} returning 1)
                insert into songs_in_playlists(songid, playlistid, ordersong)
                values(${songId}, ${playlistId}, (select coalesce(max("ordersong"), 0) + 1 from songs_in_playlists where playlistid = ${playlistId}) )`
}


export function getNameForCopiedPicture(sourcePictureLocation)
{
    
    const extension = path.extname(sourcePictureLocation)
    const cleanName = path.basename(sourcePictureLocation, extension)

    const nameWithoutNumbers = cleanName.replace(/-[0-9]+$/,'').slice(0,40)
    const uniquePictureName = `${nameWithoutNumbers}-${Math.floor(Date.now()/1000)}${extension}`

    console.log("Nov unique full name za picture",uniquePictureName)
    return uniquePictureName
}


export async function insertCopiedPlaylistIntoUser(userDestId, userSourceId, playlistId)
{

    const [sourcePlaylist] = await sql `select pictures.location, playlists.name 
                                from pictures inner join playlists on pictures.id = playlists.pictureid 
                                where playlists.id = ${playlistId}`

    if(!sourcePlaylist.location)
        throw new Error("The picture doesnt exist")

    const newPictureName = getNameForCopiedPicture(sourcePlaylist.location)
    
    const sourceFile = path.join(staticDirPath.toString(), sourcePlaylist.location)
    
    const destFile = path.join(staticDirPath.toString(), 'pictures', newPictureName.toString())
    
    await fs.copyFile(sourceFile, destFile)
    
    
    const copyNameForPlaylist= await sql`select name from playlists
                                        where name LIKE ${sourcePlaylist.name +`(%)`} or
                                        name = ${sourcePlaylist.name}`
    
                                        
    let newNameForCopiedPlaylist     
    if(copyNameForPlaylist.length !== 0)
    {
        const stringListOfCopyName = copyNameForPlaylist.map((str) => str.name)
        let num = 1
        
        while(stringListOfCopyName.includes(`${sourcePlaylist.name}(${num})`))
            {
                num = num + 1
            }
        newNameForCopiedPlaylist = sourcePlaylist.name +`(${num})`
    }
    else
        newNameForCopiedPlaylist = sourcePlaylist.name


    const [playlist] = await sql`with added_picture as (insert into pictures (location)
    values (${path.join('media','pictures', newPictureName.toString())}) 
    returning id)
    
    insert into playlists (name, pictureid, visibility, userid)
    values(
    (${newNameForCopiedPlaylist}),
    (select id from added_picture), 
    (select visibility from playlists where id = ${playlistId}), ${userDestId})
    returning id`
    
    if(!playlist)
        return 0
    
    const newPlaylistId = playlist.id
    
    await sql` with incsaved as (update playlists set saved = saved + 3 where id = ${playlistId} returning id)
    insert into songs_in_playlists (songid, playlistid, ordersong)
    select songid, ${newPlaylistId}, ordersong
    from songs_in_playlists
    inner join incsaved on songs_in_playlists.playlistid = incsaved.id`
    
    return 1

}


export async function getContentOfPlaylist(playlistId)
    {
        return await sql `with clicksinc as (update playlists set clicks = clicks + 1 where id = ${playlistId} and removed = ${false} returning id)
                    select songs.id, songs.name as "songName", songs.clicks, songs_in_playlists.ordersong as "order", pictures.location as "pictureLocation"
                    from songs_in_playlists 
                    inner join clicksinc on clicksinc.id = songs_in_playlists.playlistid
                    inner join songs on songs_in_playlists.songid = songs.id
                    inner join albums on albums.id = songs.albumid
                    inner join pictures on albums.pictureid = pictures.id
                    where songs_in_playlists.removed = ${false}
                    order by songs_in_playlists.ordersong asc   
                    `
}


export async function deleteSongFromPlaylist(playlistId, songId)
{


    await sql.begin(async (sql)=>
        {
            
        const [orderFromDeletedSong] = await sql`update songs_in_playlists
                set removed = ${true}, removedate = ${Date.now() + 1000 * 60* 60* 24 * 7}
                where playlistid = ${playlistId} and songid = ${songId} returning songorder`


         await sql `update songs_in_playlists
                    set songorder = songorder - 1
                    where songorder > ${orderFromDeletedSong.songorder} and playlistid = ${playlistId}`
    
    })
}


export async function deletePlaylistDatabase(userId, playlistId)
{
    await sql `update playlists
                set removed = ${true}, removedate = ${Date.now() + 1000 * 60* 60* 24 * 7}}
                where playlistid = ${playlistId} and userid = ${userId}`
}


export async function changeOrderInDatabase(playlistId, newOrder)
{
    //newOrder.songId, newOrder.order
    await sql`update songs_in_playlists
            set songorder = tmp.order
            from ${sql(newOrder, 'songid', 'order')} as tmp
            where songid = tmp.songid`
}