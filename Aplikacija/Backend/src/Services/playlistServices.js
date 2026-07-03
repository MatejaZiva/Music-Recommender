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


export async function changePictureDatabase(playlistId, newPictureId)
{
     await sql.begin(async (sql) =>
        {
            const [oldPictureId] = await sql`select pictureid from playlists where id = ${playlistId}`

            await sql`update playlists
                set pictureid=${newPictureId}
                where id=${playlistId}`

            await sql` update pictures 
                        set confirm = ${false}
                        where id = ${oldPictureId.pictureid}`
    })
}


export async function getAllFromDatabaseMe(userId)
{
    return await sql`select playlists.id, playlists.name, playlists.userid as "ownerId", playlists.visibility, pictures.location as "pictureLocation"
            from playlists inner join pictures on
            playlists.pictureid = pictures.id 
            where playlists.userid = ${userId} and playlists.removed = ${false}
            order by playlists.name asc, playlists.id desc`
}


export async function getPlaylistFromUser(destUserId, sourceUserId)
{

    return await sql `select playlists.id, playlists.name, playlists.userid as "ownerId", playlists.visibility, pictures.location as "pictureLocation"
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

    //treba removed za update dole and removed = ${false}
   await sql.begin(async (sql)=>
        {

            const [nextOrder] = await sql`select coalesce(max("ordersong"), 0) + 1 as "num" from songs_in_playlists where playlistid = ${playlistId}`
            
            const didAnInsertHappen = await sql `insert into songs_in_playlists(songid, playlistid, ordersong)
                            values(${songId}, ${playlistId}, ${nextOrder.num} )
                            on conflict (songid, playlistid) do update
                            set removed = ${false}, removedate = null , ordersong = ${nextOrder.num}
                            where songs_in_playlists.removed = ${true}
                            returning songid`

                            

            console.log("Al se desio insert ili ne pesme u palylist: ", didAnInsertHappen)

            if(didAnInsertHappen.length > 0)
            {
                await sql `update songs  
                            set saved = saved + 3
                            where id = ${songId}`
            }
        })
}


export function getNameForCopiedPicture(sourcePictureLocation)
{
    console.log(sourcePictureLocation)   
    const extension = path.extname(sourcePictureLocation)
    console.log("Ovo je extenstion", extension)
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


    console.log("source file bez promene:",sourcePlaylist.location)
    if(!sourcePlaylist.location)
        throw new Error("The picture doesnt exist")

    const newPictureName = getNameForCopiedPicture(sourcePlaylist.location)
    

    const sourceFile = path.join(staticDirPath.toString(), sourcePlaylist.location.split('media\\')[1])
    
    const destFile = path.join(staticDirPath.toString(), 'pictures', newPictureName.toString())
    
    console.log("OVO JE source file:",sourceFile," OVO JE dest file:",destFile)
    await fs.copyFile(sourceFile, destFile)
    
    
    const copyNameForPlaylist= await sql`select name from playlists
                                        where removed = ${false} and (name LIKE ${sourcePlaylist.name +`(%)`} or
                                        name = ${sourcePlaylist.name})`
    
                                        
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


export async function deleteSongFromPlaylist(playlistId, songs)
{
    console.log("PESME", songs)
    await sql.begin(async (sql)=>
        {
            for(const songId of songs)
            {

                const [orderFromDeletedSong] = await sql`update songs_in_playlists
                        set removed = ${true}, removedate = ${Date.now() + 1000 * 60* 60* 24 * 7}
                        where playlistid = ${playlistId} and songid = ${songId} returning ordersong`

                if(!orderFromDeletedSong)
                {
                    await sql `update songs_in_playlists
                    set ordersong = ordersong - 1
                    where ordersong > ${orderFromDeletedSong.ordersong} and playlistid = ${playlistId}`
                }
            }
    
    })
}


export async function deletePlaylistDatabase(userId, playlistId)
{
    const [oldPictureId]= await sql `update playlists
                                set removed = ${true}, removedate = ${Date.now() + 1000 * 60* 60* 24 * 7}
                                where id = ${playlistId} and userid = ${userId}
                                returning pictureid`

    await sql`update songs_in_playlists
                set removed = ${true}, removedate = ${Date.now() + 1000 * 60* 60* 24 * 7}
                where playlistid = ${playlistId}`
                
    if(!oldPictureId)
        return 

    await sql `update pictures 
                set confirm = ${false}
                where id = ${oldPictureId.pictureid}`
}


export async function changeOrderInDatabase(playlistId, newOrder)
{
    //pravi se cist niz sa vrednstima (x,y)
    const cleanArray = newOrder.map(item => [item.songid, item.ordersong]);

    console.log("OVO MI AKI SALJE",newOrder)

    await sql`update songs_in_playlists
            set ordersong = tmp.ordersong::int
            from values ${sql(cleanArray), 'songid', 'ordersong'} as tmp
            where songs_in_playlists.songid = tmp.songid::int and 
            songs_in_playlists.playlistid = ${playlistId} and 
            songs_in_playlists.removed = ${false}`
}