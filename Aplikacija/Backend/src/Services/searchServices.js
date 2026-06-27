import sql from "../Config/databaseConnection.js";




export async function searchQuery(name)
{
     const gotSongs =  await sql`with ranked as (select songs.id, songs.name, songs.location as "songLocation",
     pictures.location as "pictureLocation", (songs.clicks + songs.saved) as "popularity",
     case
        when songs.name = ${name} then 0
        else 1
    end as "nameRank"
     from songs inner join albums on songs.albumid = albums.id 
     inner join pictures on albums.pictureid = pictures.id 
     where songs.name ilike ${name + '%'} and albums.published = ${true} 
    )
     select * 
     from ranked
     order by
     "nameRank" asc, popularity desc ,id asc
     limit 10`
     

     const gotAlbums = await sql` with ranked as (select albums.id, albums.name, pictures.location as "pictureLocation",
     (albums.clicks +albums.saved) as popularity,
     case
        when albums.name = ${name} then 0
        else 1
    end as "nameRank"
     from albums inner join pictures on albums.pictureid = pictures.id 
     where albums.name ilike ${name + '%'} and albums.published = ${true}
    )
     select *
     from ranked
     order by
     "nameRank" asc, popularity desc , id asc
     limit 10`
     
//mozda dodaj priority za friends
     const gotStandardUsers = await sql` with ranked as (select users.id, users.name, users.typeofuser as "typeOfUser", pictures.location as "pictureLocation",
                                case
                                    when users.name = ${name} then 0
                                    else 1
                                end as "nameRank"
                                from users inner join pictures on users.pictureid = pictures.id
                                where users.name ilike ${name + '%'}
                                )
                                 select *
                                 from ranked
                                 order by
                                 "nameRank" asc,id asc
                                limit 10`
                             


    // const gotArtistsUsers =  await sql` with ranked as (select users.id, users.name, users.typeofuser as "typeOfUser", pictures.location as "pictureLocation",
    //                             case
    //                                 when users.name = ${name} then 0
    //                                 else 1
    //                             end as "nameRank"
    //                             from users inner join pictures on users.pictureid = pictures.id
    //                             where users.name ilike ${name + '%'} and typeofuser = "standard"
    //                             )
    //                              select *
    //                              from ranked
    //                              order by
    //                              "nameRank" asc,id asc
    //                             limit 10`
      
                             //koncept prijatelja
     const gotPlaylists = await sql `with ranked as (select playlists.id, playlists.name, playlists.visibility, playlists.userid as "owner", users.name as "ownerName", pictures.location as "pictureLocation",
                                    (playlists.clicks + playlists.saved) as popularity,
                                    case
                                        when playlists.name = ${name} then 0
                                        else 1
                                    end as "nameRank"
                                 from playlists inner join pictures on playlists.pictureid = pictures.id
                                 inner join users on playlists.userid = users.id
                                 where playlists.name ilike ${name + '%'} and playlists.visibility <> 'private' and playlists.removed = ${false}
                                )
                                 select *
                                 from ranked
                                 order by
                                 "nameRank" asc, popularity desc, id asc 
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
     //     users: gotStandardUsers.map(user=>(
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
         users: gotStandardUsers,
         playlists: gotPlaylists
     }
     
     console.log(result)
     return result    
}


export async function getMoreUsers(searchName, prevNameRank, prevId)
{

    return await sql`with ranked as (select users.id, users.name, users.typeofuser as "typeOfUser", pictures.location as "pictureLocation",
                                case
                                    when users.name = ${name} then 0
                                    else 1
                                end as "nameRank"
                                from users inner join pictures on users.pictureid = pictures.id
                                where users.name ilike ${name + '%'}
                                )
                                select *
                                from ranked
                                where ("nameRank"::int,id::int) > (${prevNameRank}::int, ${prevId}::int)
                                order by
                                "nameRank" asc,id asc
                                limit 10`
}


export async function getMorePlaylists(searchName, prevNameRank, prevPopularity, prevId)
{

    return await sql`with ranked as (select playlists.id, playlists.name, playlists.visibility, playlists.userid as "owner", users.name as "ownerName" , pictures.location as "pictureLocation",
                                    playlists.clicks, playlists.saved,
                                    case
                                        when playlists.name = ${searchName} then 0
                                        else 1
                                    end as "nameRank"
                                 from playlists inner join pictures on playlists.pictureid = pictures.id
                                 inner join users on playlists.userid = users.id
                                 where playlists.name ilike ${searchName + '%'} and playlists.visibility <> 'private'
                                )
                                 select id, name, "pictureLocation", (clicks + saved) as popularity, "nameRank" , owner, ownerName
                                 from ranked
                                 where ("nameRank"::int, -(clicks + saved)::int, id::int) > (${prevNameRank}::int, -${prevPopularity}::int, ${prevId}::int)
                                 order by
                                 "nameRank" asc, popularity desc, id asc 
                                 limit 10`
}


export async function getMoreAlbums(searchName, prevNameRank, prevPopularity, prevId)
{

    return await sql` with ranked as (select albums.id, albums.name, pictures.location as "pictureLocation",
                albums.clicks, albums.saved,
                case
                    when albums.name = ${name} then 0
                    else 1
                end as "nameRank"
                from albums inner join pictures on albums.pictureid = pictures.id 
                where albums.name ilike ${name + '%'} and albums.published = ${true}
                )
                select id, name, "pictureLocation", (clicks + saved) as popularity
                from ranked
                where ("nameRank"::int, -(clicks + saved)::int, id::int) > (${prevNameRank}::int, -${prevPopularity}::int, ${prevId}::int)
                order by
                "nameRank" asc, popularity desc, id asc
                limit 10`
                
}


export async function getMoreSongs(searchName, prevNameRank, prevPopularity, prevId)
{
//18 17 12 29 14
console.log("Uso sam za showMore songs")
console.log(prevNameRank, prevPopularity, prevId)
    return await sql `with ranked as (select songs.id, songs.name, pictures.location as "pictureLocation",
    songs.location as "songLocation",songs.clicks ,songs.saved,
    case when songs.name = ${searchName} then 0
    else 1
    end as "nameRank"
    from songs inner join albums on songs.albumid = albums.id
    inner join pictures on albums.pictureid = pictures.id
    where songs.name ilike ${searchName + '%'} and albums.published = ${true}
    )
    select id, name, (clicks + saved) as popularity, "nameRank", "songLocation", "pictureLocation"
    from ranked
    where ("nameRank"::int,-(clicks + saved)::int,id::int) > (${prevNameRank}::int,-${prevPopularity}::int, ${prevId}::int)
    order by "nameRank" asc, popularity desc, id asc
    limit 10
    `
}


export async function getTaggedUser(name, tag)
{
    return await sql `select users.id, users.name, pictures.location as "pictureLocation, typeofuser as "typeOfUser"
                    from users inner join pictures on users.pictureid = pictures.id
                    where users.name = ${name} and users.uniquetag = ${tag}`
}