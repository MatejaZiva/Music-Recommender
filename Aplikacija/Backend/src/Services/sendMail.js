import transport from '../Config/nodeMailer.js'
import sql from '../Config/databaseConnection.js'
import crypto from 'crypto'
import hashFunction from '../Config/hashFunction.js'


export async function sendMail(userId, userEmail, verificationType) 
{
    //6 cifre, 20min traje kod
    const randomCode = crypto.randomInt(100000, 999999).toString()
    await sql`insert into verification_codes (userid, code, codetype, ttl, createdat)
                values(${userId}, ${hashFunction(randomCode)}, ${verificationType}, ${Date.now() + 1000*60*20}, ${Date.now()})`

    
     await transport.sendMail({
        from: process.env.EMAIL_USERNAME,
        to: userEmail,
        subject: "Verify your account",
        html: `
        <h2>Music Recommender</h2>
        <p>Your verification code is:</p>
        <h1>${randomCode}</h1>
        `
    });    
}


export async function resendMail(userId, userEmail) 
{
    const randomCode = crypto.randomInt(100000, 999999).toString()
    await sql `update verification_codes
                set code = ${randomCode}, ttl = ${Date.now()*1000*60*20}, createdat = ${Date.now()}`

}