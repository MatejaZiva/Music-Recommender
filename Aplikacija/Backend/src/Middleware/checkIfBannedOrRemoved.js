import sql from '../Config/databaseConnection.js'


export default async function checkIfBannedOrRemoved(req, res, next)
{
    const [user] = await sql `select id from users 
                            where id = ${req.userId} and
                            banned = ${false} and
                            removed = ${false} and`

    if(!user)
        return res.sendStatus(401)

    next()
}