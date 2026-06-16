import jwt from 'jsonwebtoken'
import { checkIfRefreshTokenValid } from '../Services/refreshServices.js'
import sessionTokenCreate from '../Config/sessionTokenCreate.js'

export default async function authorization(req,res,next)
{
    try
    {
        console.log("U authorization sam")
        let auth = req.headers.authorization
        console.log(auth)
        if(!auth)
            return res.sendStatus(401)
        let token = auth.split(" ")[1]
        console.log(token)
        
        var decoded = jwt.verify(token,process.env.JWT_SECRET_KEY)
        console.log(decoded)
        req.userId = decoded.id
        req.typeOfUser = decoded.typeofuser
        console.log(req.userId)
        console.log(req.typeOfUser)
        
        next()
    }
    catch(err)
    {
        if(err instanceof jwt.TokenExpiredError)
        {
            console.log("istekao je token")
            return res.sendStatus(401)
        }
        return res.sendStatus(500)
    }

}
