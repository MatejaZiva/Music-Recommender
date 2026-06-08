import sql from '../Config/databaseConnection.js'


export async function insertPictureIntoDatabase(filePath)
{
 const result = await sql`insert into pictures(location) 
    values(${filePath})
    returning id`

    console.log("Result:",result[0].id)
    return result[0].id
}

export async function deletePictureFromDatabase()
{
    
}

