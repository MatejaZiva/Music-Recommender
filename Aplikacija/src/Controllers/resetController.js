import * as refreshServices from "../Services/refreshServices.js"
import crypto, { hash } from 'crypto'
import accessTokenCreation from '../Config/sessionTokenCreate.js'
import hashFunction from "../Config/hashFunction.js"

export async function getNewSessionToken(req,res)
{
    //moze se desi race condition i to pogledaj\
    console.log(req.cookies.refreshToken)
   if(req.cookies?.refreshToken === undefined)
    {
        console.log("nema cookie refeshToken???")
        return res.status(401).json
        ({
            success: false,
            message: "No refresh token"
        })
    }

    let hashedRefreshToken = hashFunction(req.cookies.refreshToken)
    console.log("Hashed Refresh token:",hashedRefreshToken)
    let success
    try
    {
        success = await refreshServices.getRefreshToken(hashedRefreshToken)
    }
    catch(err)
    {
        console.log("Puce srv")
        return res.status(500).json({"success":false,"message":"Database has failed"})
    }
        
    if(success.length === 0)
        {
            console.log("sucess.length====0")
            //treba logout jer je istekao refreshToken ali i da se obrise refreshToken
            try
            {//CON vec sta god mozda ovo nece ni treba
                await refreshServices.deleteRefreshToken(hashedRefreshToken)
            }
            catch(err)
            {
                return res.status(500).json({"success":false,"message":"Database has failed"})
            }
            
            
            res.clearCookie("refreshToken",{httpOnly: true,secure:true,sameSite:"none"})
            
            res.status(401).json({"success":false,"message":"Refresh token is invaild/expired"})
            return
        }
        
        console.log("sucess.length nije nula")
   const accessToken = accessTokenCreation({id:success[0].userid,typeofuser:success[0].typeofuser,random: crypto.randomUUID()})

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
        res.clearCookie("refreshToken",{httpOnly: true,secure:true,sameSite:"none"})
    }
    catch(err)
    {
        return res.status(500).json({"success":false,"messsage":"Database has failed"})
    }

    res.sendStatus(204)
}