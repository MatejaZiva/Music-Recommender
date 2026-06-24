import sql from '../Config/databaseConnection.js'


export async function insertNewFriendRequest(srcUserId, destUserId)
{

    return await sql `insert into friendships (sourceuserid, destuserid, createdat)
                select ${srcUserId}, ${destUserId}, ${Date.now()}
                where not exists (select 1
                                    from friendships
                                    where (sourceuserid = ${srcUserId} and destuserid = ${destUserId}) or
                                    (sourceuserid = ${destUserId} and destuserid = ${srcUserId}) )
                returning friendstatus`
}


export async function acceptFriendRequest(srcUserId, destUserId)
{
    return await sql `update friendships
                set friendstatus = ${'accepted'}
                where sourceuserid = ${srcUserId} and destuserid = ${destUserId}
                returning friendstatus`
}


export async function handleFriendRequest(sourceUserId, destUserId)
{
    return await sql `delete from friendships
                where sourceuserid = ${sourceUserId} and destuserid = ${destUserId} and friendstatus = 'pending'`
}


export async function unfriendFriend(userId1, userId2)
{
    return await sql `delete from friendships
            where ( (sourceuserid = ${userId1} and destuserid = ${userId2}) or 
                  (sourceuserid = ${userId2} and destuserid = ${userId1}) ) and friendstatus = 'accepted'`
}



export async function getAllFriends(userId) 
{
    return await sql`with friends as 
    (select destuserid as friendid
        from friendships
        where sourceuserid = ${userId} and friendstatus = 'accepted'

        union

        select sourceuserid as friendid
        from friendships
        where destuserid = ${userId} and friendstatus = 'accepted'
    )
        
    select users.id, users.name, pictures.location as "pictureLocation"
    from users inner join friends on users.id = friends.friendid
    inner join pictures on users.pictureid = pictures.id 
    order by users.name asc, users.id asc   
    `    
}


export async function getAllFriendRequests(userId)
{
    return await sql `select users.id, users.name, pictures.location as "pictureLocation"
                    from users inner join friendships on users.id = friendships.sourceuserid
                    inner join pictures on pictures.id = users.pictureid
                    where destuserid = ${userId} and friendstatus = 'pending'
                    order by friendships.createdat desc, friendships.sourceuserid asc`
}