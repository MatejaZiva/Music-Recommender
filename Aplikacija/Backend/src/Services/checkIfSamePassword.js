import { checkPassword } from "../Services/userServices.js"; 
import hashFunction from "../Config/hashFunction.js";


export default async function checkIfSamePassword(req, res, next)
{
    let success
    try
    {
        success = await checkPassword(hashFunction(req.body.password))
    }
    catch(err)
    {
        return res.sendStatus(500)
    }

    if(success.length === 1)
    {
        return res.sendStatus(400)
    }

    next()
}