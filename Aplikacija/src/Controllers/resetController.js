import * as refreshServices from "../Services/refreshServices.js"
import crypto from 'crypto'
import accessTokenCreation from '../Config/sessionTokenCreate.js'
import hashFunction from "../Config/hashFunction.js"

export async function getNewSessionToken(req,res)
{
    //moze se desi race condition i to pogledaj
   if(req.cookies?.refreshToken === undefined)
    {
        return res.status(401).json
        ({
            success: false,
            message: "No refresh token"
        })
    }

    let hashedRefreshToken = hashFunction(req.cookies.refreshToken)
    let success
    try
    {
        success = await refreshServices.getRefreshToken(hashedRefreshToken)
    }
    catch(err)
    {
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
              return res.status(500).json({"success":false,"message":"Database has failed"})
            }
            
            
            res.clearCookie("refreshToken",{httpOnly: true,secure:false,sameSite:"strict"})

            res.status(401).json({"success":false,"message":"Refresh token is invaild/expired"})
            return
        }

   const accessToken = accessTokenCreation({id:success[0].id,typeofuser:success[0].typeofuser})

   res.status(201).json({"message":"New access token has been assigned",
                        "success":true, "token":accessToken })
}


export async function deleteResetToken(req,res)
{

    if(req.cookies?.refreshToken === undefined)
    {
        return res.status(401).json
        ({
            success: false,
            message: "No refresh token"
        })
    }

    try
    {
        await refreshServices.deleteRefreshToken(hashFunction(req.cookies.refreshToken))
        req.cookies.clearCookie("refreshToken",{httpOnly: true,secure:false,sameSite:"strict"})
    }
    catch(err)
    {
        return res.status(500).json({"success":false,"messsage":"Database has failed"})
    }

    res.sendStatus(204)
}