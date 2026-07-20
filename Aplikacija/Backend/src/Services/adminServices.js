import sql from '../Config/databaseConnection.js'
import crypto from 'crypto'
import hashFunction from '../Config/hashFunction.js'
import {getIo} from '../webSocket/webSocketInit.js'

export async function createAdminDatabase(username, password) 
{
    await sql`insert into users (name, typeofuser, username, password, pictureid, uniquetag)
    values(${crypto.randomBytes(10).toString('hex')}, 'administrator', ${username}, ${hashFunction(password)},'1', '000000')`   
}


export async function banUserDatabase(userId, period)
{
    if(period)
    {
        await sql `update users
                    set banned = ${true}, banduration = ${Date.now() + period}
                    where id = ${userId}`
    }
    else
    {
        await sql `update users
                    set banned = ${true}, banduration = ${period}
                    where id = ${userId}`
    }

}


async function warningPoints(userId, numberOfPointsGained)
{
     const [deleteCounter] = await sql`update users
                            set deletecounter = deletecounter + ${numberOfPointsGained}
                            where id = ${userId}
                            returning deletecounter`

            if(deleteCounter.deletecounter > 20)
            {
               await sql `update users
                        set banned = ${true}, banduration = ${1000 * 60* 60* 24 * 7}, deletecounter = ${0}
                        where id = ${userId}`

                const io = getIo()
                io.to(`user_${userId}`).emit('banned', "You have been banned for violating the terms of service")
            }
}


export async function removeComment(commentId)
{
    await sql.begin(async (sql)=>
        {

            const [userId] = await sql `update comments
                            set removed = ${true}, removedate = ${Date.now() + 1000 * 60* 60* 24 * 7}
                            where id = ${commentId}
                            returning userid`

            if(!userId)
                return

            await warningPoints(userId.userid, 1)
        })
}


export async function removeAlbum(albumId)
{
    
    await sql.begin(async (sql)=>
            {
                const removeDate = Date.now() + 1000 * 60* 60* 24 * 7
            
                const [albumInfo] = await sql`update albums
                        set removed = ${true}, removedate = ${removeDate}
                        where id = ${albumId} and published = ${true} and removed = ${false}
                        returning pictureid, artistid`

                if(!albumInfo)
                    return

                await sql`update songs
                        set removed = ${true}, removedate = ${removeDate}
                        where albumid = ${albumId}`

                await sql `update pictures
                        set confirm = ${false}
                        where id = ${albumInfo.pictureid}`

                 await warningPoints(albumInfo.artistid, 3)

            })
}


export async function removePlaylist(playlistId)
{
    await sql.begin(async (sql)=>
            {

                const [userId] = await sql `update playlists 
                        set removed = ${true}, removedate = ${Date.now() + 1000 * 60* 60* 24 * 7}
                        where id = ${playlistId}
                        returning userid`
                
                if(!userId)
                    return

                await warningPoints(userId.userid, 3)
            })
}


export async function removeUser(userId) 
{

    await sql.begin(async (sql)=>
        {

            await sql`update users
                    set pictureid = null
                    where id = ${userId} and pictureid = ${1}`

            await sql`update users
                    set removed = ${true}, removedate = ${Date.now() + 1000 * 60* 60* 24 * 7}
                    where id = ${userId} and
                    typeofuser <> ${'administrator'} and
                    banned = ${true} and
                    banduration is ${null}` 
                    //znaci da je banned zauvek pa tek tad moze obrises nalog
        })
}



export async function unbanUserDB(userId)
{
    await sql`update users
            set banned = ${false}, banduration = 0
            where id = ${userId} and banned = ${true}`
}