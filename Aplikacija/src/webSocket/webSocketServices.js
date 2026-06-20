import sql from '../Config/databaseConnection.js'




export async function insertComment(data)
{
//createdate salji kao string tipa '2026-05-25'
    const date = new Date().toISOString()
    return await sql `insert into comments (songid, userid, createdate ,comment)
                    values(${data.songId}, ${data.userId}, ${date}, ${data.comment})
                    returning *`
}