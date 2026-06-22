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
        
   const accessToken = accessTokenCreation({id:success[0].userid,typeofuser:success[0].typeofuser,random: crypto.randomUUID()})

   console.log("New session TOKEN: ",accessToken)
   res.status(201).json({"message":"New access token has been assigned",
                        "success":true, "token":accessToken })
}


export async function deleteResetToken(req,res)
{

    console.log("Pokusaj da obrisem refresh token")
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
        console.log("Al ce izbrises?")
        await refreshServices.deleteRefreshToken(hashFunction(req.cookies.refreshToken))
        res.clearCookie("refreshToken",{httpOnly: true,secure:true,sameSite:"none"})
        console.log("USPEO SAM")
        res.sendStatus(204)
    }
    catch(err)
    {
        return res.status(500).json({"success":false,"messsage":"Database has failed"})
    }

}