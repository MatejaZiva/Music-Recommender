import * as refreshServices from "../Services/refreshServices.js"
import crypto, { hash } from 'crypto'
import accessTokenCreation from '../Config/sessionTokenCreate.js'
import hashFunction from "../Config/hashFunction.js"

export async function getNewSessionToken(req,res)
{
    console.log("poziv opet session token")
   if(req.cookies?.refreshToken === undefined)
    {
        return res.status(401).json
        ({
            success: false,
            message: "No refresh token"
        })
    }
    console.log(req.cookies.refreshToken)

    let hashedRefreshToken = hashFunction(req.cookies.refreshToken)
    let success

    try
    {
        success = await refreshServices.getRefreshToken(hashedRefreshToken)
    }
    catch(err)
    {
        console.log(err)
        return res.status(500).json({"success":false,"message":"Database has failed"})
    }
        
    if(success.length === 0)
        {
            //treba logout jer je istekao refreshToken ali i da se obrise refreshToken
            try
            {//CON vec sta god mozda ovo nece ni treba
                await refreshServices.deleteRefreshToken(hashedRefreshToken)
            }
            catch(err)
            {
                console.log(err)
                return res.status(500).json({"success":false,"message":"Database has failed"})
            }
            
            
            res.clearCookie("refreshToken",{httpOnly: true,secure:true,sameSite:"none"})
            
            res.status(401).json({"success":false,"message":"Refresh token is invaild/expired"})
            return
        }
        
   const accessToken = accessTokenCreation({id:success[0].userid,typeofuser:success[0].typeofuser,random: crypto.randomUUID()})

   res.status(201).json({"message":"New access token has been assigned",
                        "success":true, "token":accessToken })
}


export async function deleteRefreshToken(req,res)
{

    if(req.cookies?.refreshToken === undefined)
    {
        return res.status(401).json({
            success: false,
            message: "No refresh token"
        })
    }

    try
    {
        await refreshServices.deleteRefreshToken(hashFunction(req.cookies.refreshToken))
        res.clearCookie("refreshToken",{httpOnly: true,secure:true,sameSite:"none"})
        res.sendStatus(204)
    }
    catch(err)
    {
        return res.status(500).json({"success":false,"message":"Database has failed"})
    }

}


