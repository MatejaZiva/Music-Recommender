import sql from '../Config/databaseConnection.js'


export async function getAllFollowers(artistId)
    {
        const followers = await sql`select artist_followers.userid, users.name, pictures.location as "pictureLocation"
                        from artist_followers inner join users on artist_followers.userid = users.id
                        inner join pictures on users.pictureid = pictures.id
                        where artistid = ${artistId} `

        return followers
        // const artistInfo =  await sql `select users.id, users.name, pictures.location as "pictureLocation"
        //             from users inner join pictures on users.pictureid = pictures.id
        //             where users.id = ${artistId} `

    // return {followers:followers, artist:artistInfo[0]}        
}



export async function  insertFollowerIntoDatabase(artistId, userId)
{
    await sql`insert into artist_followers (artistid, userid)
            values(${artistId}, ${userId})`
}


export async function deleteFollower(artistsId, userId)
{
    return await sql `delete from artist_followers
                where artistid = ${artistsId} and userid = ${userId}
                returning *`
}


export async function getAllFollowersId(artistId)
{
    return await sql `select userid from artist_followers
                     where artistid = ${artistId}
                     returning artistid`
}


export async function getAllArtistFollowingId(userId)
{
    return await sql `select artistid from artist_followers
        where userid = ${userId}`
}