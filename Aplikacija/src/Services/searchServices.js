import sql from "../Config/databaseConnection.js";




//songs, users,albums,playlists
export async function searchQuery(name)
{
    try
    {
        //mozda proveri da uradis songs.clicks + songs.saved = popularity pa da ubrzas ovo sa with (virtualana tabela)
        //mozda pretvori u index kasnije za cliks+saved idk
        // const gotSongs =  await sql`select songs.id, songs.name, songs.location, pictures.location
        // from songs inner join albums on songs.albumid = albums.id 
        // inner join pictures on  albums.pictureid = pictures.id 
        // where songs.name ilike ${query + '%'} and albums.published = ${true} and ( songs.clicks + songs.saved < ${lastPopularity} 
        // or songs.clicks + songs.saved = ${lastPopularity} and id > ${lastId})
        // order by songs.clicks + songs.saved desc , songs.id asc
        // limit 10`
        const gotSongs =  await sql`select songs.id, songs.name, songs.location as "songLocation", pictures.location as "pictureLocation"
        from songs inner join albums on songs.albumid = albums.id 
        inner join pictures on albums.pictureid = pictures.id 
        where songs.name ilike ${name + '%'} and albums.published = ${true} 
        order by songs.clicks + songs.saved desc , songs.id asc
        limit 10`
        
        const gotAlbums = await sql`select albums.id, albums.name, pictures.location as as pictureLocation
        from albums inner join pictures on albums.pictureid = pictures.id 
        where albums.name ilike ${name + '%'} and albums.published = ${true}
        order by albums.clicks + albums.saved desc, albums.id asc
        limit 10`
        

        const gotUsers = await sql`select users.id, users.name, users.typeofuser as "typeOfUser", pictures.location as "pictureLocation"
                                from users inner join pictures on users.pictureid = pictures.id
                                where users.name ilike ${name + '%'}
                                order by
                                case
                                    when users.name = ${name} then 0
                                    when users.name ilike ${name + '%'} then 1
                                    else 2
                                end,
                                users.name asc
                                limit 10`
                                
         
                                //koncept prijatelja
        const gotPlaylists = await sql `select playlists.id, playlists.name, playlists.visibility, pictures.location as as "pictureLocation"
                                    from playlists inner join pictures on playlists.pictureid = pictures.id
                                    where playlists.name ilike ${name + '%'} and playlists.visibility <> 'private'
                                    order by playlists.clicks + playlists.saved desc, playlists.id asc
                                    limit 10`

        


        // let result = {songs: gotSongs.map(song=>(
        //     {id: song.id,
        //     name: song.name , 
        //     location: song.location,
        //     pictureLocation: song.pictureLocation})),
        
        //     albums: gotAlbums.map(album => (
        //     {
        //         id: album.id,
        //         name: album.name,
        //         pictureLocation: album.pictureLocation
        //     })),

        //     users: gotUsers.map(user=>(
        //         {
        //             id: user.id,
        //             name: user.name,
        //             pictureLocation: user.pictureLocation,
        //             typeOfUser: user.typeOfUser
        //         })),

        //     playlists: gotPlaylists.map(playlist=>(
        //         {
        //             id: playlist.id,
        //             name: playlist.name,
        //             pictureLocation: playlist.location
        //         }))
                        
        
        // }

        const result =
         {
            songs: gotSongs,
            albums: gotAlbums,
            users: gotUsers,
            playlists: gotPlaylists
        }
        
        console.log(result)
        return result
    }
    catch(err)
    {
        console.log(err)
    }


    
}