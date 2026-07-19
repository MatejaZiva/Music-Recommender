import sql from '../Config/databaseConnection.js'



export async function insertNewRefreshToken(refreshToken,userId,typeOfUser)
{
    let oneWeekInMiliSeconds = 7*24*60*60*1000
    await sql`insert into refresh_tokens (refreshtoken,expdate,userid,typeofuser)
        values(${refreshToken},${Date.now() +oneWeekInMiliSeconds},${userId},${typeOfUser})`

}


export async function getRefreshToken(refreshToken)
{
    return await sql`select userid,typeofuser from refresh_tokens 
    where refreshtoken=${refreshToken} and 
    expdate>${Date.now()} and
    verified = ${true} and
    banned = ${false} and
    removed = ${false}`
}


export async function deleteRefreshToken(refreshToken)
{
     await sql`delete from refresh_tokens where refreshtoken=${refreshToken}`
}

export async function checkIfRefreshTokenValid(refreshToken,expDate)
{
    await sql`select userid,typeofuser from refresh_tokens where refreshtoken=${refreshToken} and expdate>${expDate}`
}


export async function deleteAllRefreshTokensForUser(userId)
{
    await sql` delete from refresh_tokens
                where userid = ${userId}`
}