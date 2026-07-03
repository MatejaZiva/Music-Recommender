import sql from './databaseConnection.js'
import cron from 'node-cron'
import fs from 'fs/promises'
import { pictureDir, staticDirPath } from './pathsForUploading.js'
import { songsDir } from './pathsForUploading.js'
import path  from 'path'
import { deletePlaylist } from '../Controllers/adminController.js'


async function deleteAlbum()
{
        const results = await sql`select songs.location as "songLocation", pictures.location as"pictureLocation", albums.id
                                    from albums                             
                                    inner join songs on songs.albumid = albums.id
                                    inner join pictures on pictures.id = albums.pictureid                               
                                    where  (albums.removed = ${true} and albums.removedate < ${Date.now()}) or 
                                        (albums.published = ${false} and albums.createdat < ${Date.now() + 7*24*60*60*1000} )
                                        limit 100`
        const albumsMap = new Map()

        for (const result of results) 
        {
            if(!albumsMap.has(result.id)) 
                albumsMap.set(result.id, {picture: result.pictureLocation ?? null, songs: []})

            albumsMap.get(result.id).songs.push(result.songLocation)
        }
        
        for(const [alumId, data] of albumsMap)
        {
                if(data.picture)
                {
                    const index = data.picture.indexOf('\\')
                    const result = data.picture.slice(0, index + 1)
                    const pictureAbsoluteLocation = path.join(staticDirPath, result)
                    await fs.unlink(pictureAbsoluteLocation)
                }

                for (const songPath of data.songs) 
                {
                    const absoluteSongPath = path.join(staticDirPath, songPath)
                    await fs.unlink(absoluteSongPath).catch(() => {})
                }
        }
        
        
        const albumIds = [...albumsMap.keys()]
        if (albumIds.length > 0) 
            {
                await sql` delete from albums
                where id = any(${albumIds})`
            }

}

async function deletePlaylist()
{
    const results = await sql`select pictures.location as "pictureLocation", playlists.id
                from playlists                             
                left join pictures on pictures.id = playlists.pictureid                               
                where playlists.removed = ${true} 
                and playlists.removedate < ${Date.now()}
                limit 100   `

    const playlistsMap = new Map()

    for (const result of results) 
    {
        if (!playlistsMap.has(result.id))
            playlistsMap.set(result.id, {picture: result.pictureLocation ?? null})
    }

    for (const [playlistId, data] of playlistsMap) 
    {
        if (data.picture) 
        {
            const pictureAbsoluteLocation = path.join(staticDirPath, data.picture)
            await fs.unlink(pictureAbsoluteLocation).catch(() => {})
        }
    }

    const playlistIds = [...playlistsMap.keys()]

    if (playlistIds.length > 0) 
    {
        await sql`delete from playlists
                where id = any(${playlistIds})`
    }
}

export default async function cronSchedulerCleanUp()
{
    //optional sekunde, minuti, sati, dan u mesec, mesec, dan u nedelji
    cron.schedule('0 0 1 * *', async () =>
        {
            try
            {
                await sql`delete from refresh_tokens
                where expdate < ${Date.now()}`

                await sql`delete from comments
                where removed = ${true} and removedate < ${Date.now()}`
                
                await sql`delete from liked_comments
                where removed = ${true}`
                
                await deleteAlbum()

                await deletePlaylist()
                
                await sql`delete from songs_in_playlists
                where removed = ${true} and removedate < ${Date.now()}`
                
            }
            catch(err)
            {
                console.log(err)
            }
        })


 
    
}