import sql from '../Config/databaseConnection.js'
import path from 'path'

export default async function putPictureLocation(id, location)
{
    try
    {
        console.log("OVO SU ID I LOCATION ZA PUT PICTRUE LOCATION",id, location)
        await sql`update pictures
        set location =  ${path.join('media', 'pictures',location.toString())}, confirm = ${true}
        where id = ${id}`
    }
    catch(err)
    {
        console.log(err)
    }
}