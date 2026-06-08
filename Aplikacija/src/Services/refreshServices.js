import sql from '../Config/databaseConnection.js'



export async function insertNewRefreshToken(refreshToken,userId,typeOfUser)
{
    let oneWeekInSeconds = 7*24*60*60
    await sql`insert into refresh_tokens (refreshtoken,expdate,userid,typeofuser)
        values(${refreshToken},${Math.floor(Date.now()/1000) +oneWeekInSeconds},${userId},${typeOfUser})`

}


export async function getRefreshToken(refreshToken)
{
    return await sql`select userid,typeofuser from refresh_tokens where refreshtoken=${refreshToken} and expdate>${Math.floor(Date.now()/1000)}`
}


export async function deleteRefreshToken(refreshToken)
{
     await sql`delete from refresh_tokens where refreshtoken=${refreshToken}`
}

export async function checkIfRefreshTokenValid(refreshToken,expDate)
{
    await sql`select userid,typeofuser from refresh_tokens where refreshtoken=${refreshToken} and expdate>${expDate}`
}