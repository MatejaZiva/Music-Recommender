import sql from '../Config/databaseConnection.js'




export default async function insertPicture(req, res, next)
{
    try
    {

      req.pictureId = await sql `insert into pictures (location)
                    values (null)
                    returning id`
        next()

    }
    catch(err)
    {
        res.sendStatus(500)
    }

}