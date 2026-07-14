import jwt from 'jsonwebtoken'
import { checkIfRefreshTokenValid } from '../Services/refreshServices.js'
import sessionTokenCreate from '../Config/sessionTokenCreate.js'

export default function authorization(req,res,next)
{
    try
    {
        let auth = req.headers.authorization
        if(!auth)
            return res.sendStatus(401)
        let token = auth.split(" ")[1]
        
        var decoded = jwt.verify(token,process.env.JWT_SECRET_KEY)
        req.userId = decoded.id
        req.typeOfUser = decoded.typeofuser
        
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
