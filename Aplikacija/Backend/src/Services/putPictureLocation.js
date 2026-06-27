import sql from '../Config/databaseConnection.js'
import path from 'path'

export default async function putPictureLocation(id, location)
{
    try
    {
        console.log(id, location)
        await sql`update pictures
        set location =  ${path.join('media', 'pictures',location.toString())}
        where id = ${id}`
    }
    catch(err)
    {
        console.log(err)
    }
}