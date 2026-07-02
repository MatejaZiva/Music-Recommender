import sql from "../Config/databaseConnection.js";




export async function searchQuery(userId, name)
{
     const gotSongs =  await sql`with ranked as (select songs.id, songs.name, songs.location as "songLocation", albums.id as "albumId",
                                albums.name as "albumName", users.id as "ownerId", users.name as "ownerName",
                                pictures.location as "pictureLocation", (songs.clicks + songs.saved) as "popularity",
                                case
                                    when songs.name = ${name} then 0
                                    else 1
                                end as "nameRank"
                                from songs inner join albums on songs.albumid = albums.id 
                                inner join pictures on albums.pictureid = pictures.id 
                                inner join users on albums.artistid = users.id
                                where songs.name ilike ${name + '%'} and albums.published = ${true} 
                                )
                                select * 
                                from ranked
                                order by
                                "nameRank" asc, popularity desc ,id asc
                                limit 10`
     

     const gotAlbums = await sql` with ranked as (select albums.id, albums.name, pictures.location as "pictureLocation",
                            users.id as "ownerId", users.name as "ownerName", (albums.clicks + albums.saved) as "popularity",
                            case
                                when albums.name = ${name} then 0
                                else 1
                            end as "nameRank"
                            from albums 
                            inner join pictures on albums.pictureid = pictures.id 
                            inner join users on albums.artistid = users.id
                            where albums.name ilike ${name + '%'} and albums.published = ${true}
                            )
                            select *
                            from ranked
                            order by
                            "nameRank" asc, "popularity" desc , id asc
                            limit 10`
     
    //izbrisi da tvoj profil izadje
     const gotStandardUsers = await sql` with ranked as (select users.id, users.name, users.typeofuser as "typeOfUser", pictures.location as "pictureLocation",
                                case
                                    when users.name = ${name} then 0
                                    else 1
                                end as "nameRank"
                                from users inner join pictures on users.pictureid = pictures.id
                                where users.name ilike ${name + '%'} and users.typeofuser = 'standard' and users.id <> ${userId}
                                )
                                select *
                                from ranked
                                order by
                                "nameRank" asc,id asc
                                limit 10`
                             

    //izbrisi da tvoj profil izadje
    const gotArtistsUsers =  await sql` with ranked as (select count(artist_followers.artistid) as "followers", users.id, users.name,
                                users.typeofuser as "typeOfUser", pictures.location as "pictureLocation",
                                case
                                    when users.name = ${name} then 0
                                    else 1
                                end as "nameRank"
                                from users 
                                inner join pictures on users.pictureid = pictures.id
                                left join artist_followers on users.id = artist_followers.artistid
                                where users.name ilike ${name + '%'} and typeofuser = 'artist' and users.id <> ${userId}
                                group by users.id, users.name, users.typeofuser, pictures.location
                                )
                                 select *
                                 from ranked
                                 order by
                                 "nameRank" asc, "followers" desc, id asc
                                limit 10`
      

     const gotPlaylists = await sql `with ranked as (select playlists.id, playlists.name, playlists.visibility, playlists.userid as "ownerId", 
                                    users.name as "ownerName", pictures.location as "pictureLocation",
                                    (playlists.clicks + playlists.saved) as popularity,
                                    case
                                        when playlists.name = ${name} then 0
                                        else 1
                                    end as "nameRank"
                                
                                 from playlists inner join 
                                 pictures on playlists.pictureid = pictures.id
                                 inner join users on playlists.userid = users.id

                                 where playlists.name ilike ${name + '%'} and 
                                 playlists.removed = ${false} and 
                                 playlists.visibility ='public' and
                                 playlists.userid <> ${userId}
                                )
                                 select *
                                 from ranked
                                 order by
                                 "nameRank" asc, popularity desc, id asc 
                                 limit 10`
     
                     
     
     const result =
      {
         songs: gotSongs,
         albums: gotAlbums,
         standardUsers: gotStandardUsers,
         artists: gotArtistsUsers,
         playlists: gotPlaylists
     }
     
     console.log(result)
     return result    
}


export async function getMoreStandardUsers(searchName, prevNameRank, prevId)
{

    return await sql`with ranked as (select  users.id, users.name, users.typeofuser as "typeOfUser", pictures.location as "pictureLocation",
                                case
                                    when users.name = ${searchName} then 0
                                    else 1
                                end as "nameRank"
                                from users
                                inner join pictures on users.pictureid = pictures.id
                                where users.name ilike ${searchName + '%'} and users.typeofuser = 'standard'
                                )
                                select *
                                from ranked
                                where ("nameRank"::int, id::int) > (${prevNameRank}::int, ${prevId}::int)
                                order by
                                "nameRank" asc, id asc
                                limit 10`
}


export async function getMoreArtists(searchName, prevNameRank, prevFollowersCount, prevId)
{

    return await sql`with ranked as (select count(artist_followers.artistid) as "followers", users.id, users.name, users.typeofuser as "typeOfUser", pictures.location as "pictureLocation",
                                case
                                    when users.name = ${searchName} then 0
                                    else 1
                                end as "nameRank"
                                from users 
                                inner join pictures on users.pictureid = pictures.id
                                left join artist_followers on users.id = artist_followers.artistid
                                where users.name ilike ${searchName + '%'} and users.typeofuser = 'artist'
                                group by users.id, users.name, users.typeofuser, pictures.location
                                )
                                select *
                                from ranked
                                where ("nameRank"::int, -"followers"::int, id::int) > (${prevNameRank}::int, -${prevFollowersCount}::int, ${prevId}::int)
                                order by
                                "nameRank" asc, "followers" desc, id asc
                                limit 10`
}


export async function getMorePlaylists(searchName, prevNameRank, prevPopularity, prevId)
{

    return await sql`with ranked as (select playlists.id, playlists.name, playlists.visibility, playlists.userid as "ownerId", users.name as "ownerName" , pictures.location as "pictureLocation",
                                    playlists.clicks, playlists.saved,
                                    case
                                        when playlists.name = ${searchName} then 0
                                        else 1
                                    end as "nameRank"
                                 from playlists inner join pictures on playlists.pictureid = pictures.id
                                 inner join users on playlists.userid = users.id
                                 where playlists.name ilike ${searchName + '%'} and playlists.visibility <> 'private'
                                )
                                 select id, name, "pictureLocation", (clicks + saved) as popularity, "nameRank" , ownerId, "ownerName"
                                 from ranked
                                 where ("nameRank"::int, -(clicks + saved)::int, id::int) > (${prevNameRank}::int, -${prevPopularity}::int, ${prevId}::int)
                                 order by
                                 "nameRank" asc, popularity desc, id asc 
                                 limit 10`
}


export async function getMoreAlbums(searchName, prevNameRank, prevPopularity, prevId)
{

    return await sql` with ranked as (select albums.id, albums.name, pictures.location as "pictureLocation",
                users.id as "ownerId", users.name as "ownerName", albums.clicks, albums.saved,
                case
                    when albums.name = ${searchName} then 0
                    else 1
                end as "nameRank"
                from albums 
                inner join pictures on albums.pictureid = pictures.id 
                inner join users on albums.artistid = users.id
                where albums.name ilike ${searchName + '%'} and albums.published = ${true}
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
    return await sql `with ranked as (select songs.id, songs.name, pictures.location as "pictureLocation",
    songs.location as "songLocation",songs.clicks ,songs.saved, users.id as "ownerId", users.name as "ownerName",
    albums.id as "albumId", albums.name as "albumName",
    case when songs.name = ${searchName} then 0
    else 1
    end as "nameRank"
    from songs 
    inner join albums on songs.albumid = albums.id
    inner join pictures on albums.pictureid = pictures.id
    inner join users on albums.artistid = users.id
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
    return await sql `select users.id, users.name, pictures.location as "pictureLocation", typeofuser as "typeOfUser"
                    from users 
                    inner join pictures on users.pictureid = pictures.id
                    where users.name = ${name} and users.uniquetag = ${tag}`
}