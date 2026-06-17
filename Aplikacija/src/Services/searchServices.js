import sql from "../Config/databaseConnection.js";




//songs, users,albums,playlists
export async function searchQuery(name)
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
     console.log(name)
     const gotSongs =  await sql`select songs.id, songs.name, songs.location as "songLocation", pictures.location as "pictureLocation"
     from songs inner join albums on songs.albumid = albums.id 
     inner join pictures on albums.pictureid = pictures.id 
     where songs.name ilike ${name + '%'} and albums.published = ${true} 
     order by
     case
        when songs.name = ${name} then 0
        else 1
    end asc, 
     (songs.clicks + songs.saved) desc , songs.id asc
     limit 10`
     

     const gotAlbums = await sql`select albums.id, albums.name, pictures.location as "pictureLocation"
     from albums inner join pictures on albums.pictureid = pictures.id 
     where albums.name ilike ${name + '%'} and albums.published = ${true}
     order by
     case
        when albums.name = ${name} then 0
        else 1
     end asc, 
     (albums.clicks + albums.saved) desc, albums.id asc
     limit 10`
     

     const gotUsers = await sql`select users.id, users.name, users.typeofuser as "typeOfUser", pictures.location as "pictureLocation"
                             from users inner join pictures on users.pictureid = pictures.id
                             where users.name ilike ${name + '%'}
                             order by
                             case
                                 when users.name = ${name} then 0
                                 else 1
                             end asc,
                             users.name asc, users.id asc
                             limit 10`
                             
      
                             //koncept prijatelja
     const gotPlaylists = await sql `select playlists.id, playlists.name, playlists.visibility, pictures.location as "pictureLocation"
                                 from playlists inner join pictures on playlists.pictureid = pictures.id
                                 where playlists.name ilike ${name + '%'} and playlists.visibility <> 'private'
                                 order by 
                                 case
                                    when playlists.name = ${name} then 0
                                    else 1
                                end asc,
                                (playlists.clicks + playlists.saved) desc, playlists.id asc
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


export async function getMoreUsers(searchName,prevName,prevId)
{

//sortira po rank, pa onda po name pa onda po id 
//mozda problem sa ovo case i sto ne koristim taj rank da proveravam kod tuple
    return await sql`select users.id, users.name, users.typeofuser as "typeOfUser", pictures.location as "pictureLocation"
                from users inner join pictures on users.pictureid = pictures.id
                where users.name ilike ${searchName + '%'} and (users.name, users.id) > (${prevName},${prevId})
                order by
                case
                    when users.name = ${searchName} then 0
                    else 1
                end asc,
                users.name asc, users.id asc
                limit 10`
}


export async function getMorePlaylists(searchName, prevName, prevId)
{

    return await sql`select playlists.id, playlists.name, playlists.visibility, pictures.location as "pictureLocation"
                from playlists inner join pictures on playlists.pictureid = pictures.id
                where playlists.name ilike ${searchName + '%'} and (playlists.name, playlists.id) > (${prevName},${prevId})
                order by
                case
                    when playlists.name = ${searchName} then 0
                    else 1
                end asc,
                playlists.name asc, playlists.id asc
                limit 10`
}


export async function getMoreAlbums(searchName, prevName, prevId)
{

    return await sql`select albums.id, albums.name, pictures.location as "pictureLocation"
                from albums inner join pictures on albums.pictureid = pictures.id
                where albums.name ilike ${searchName + '%'} and (albums.name, albums.id) > (${prevName},${prevId})
                order by
                case
                    when albums.name = ${searchName} then 0
                    else 1
                end asc,
                albums.name asc, albums.id asc
                limit 10`
}


export async function getMoreSongs(searchName, prevName, prevId)
{

    return await sql`select songs.id, songs.name, pictures.location as "pictureLocation", songs.location as "songLocation"
                from songs inner join pictures on songs.pictureid = pictures.id
                where songs.name ilike ${searchName + '%'} and (songs.name, songs.id) > (${prevName},${prevId})
                order by
                case
                    when songs.name = ${searchName} then 0
                    else 1
                end asc,
                songs.name asc, songs.id asc
                limit 10`
}