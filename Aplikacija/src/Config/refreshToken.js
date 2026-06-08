import crypto from 'crypto'

export function refreshTokenCreation()
{
    let oneWeekInSeconds = 7*24*60*60
    let refreshTokenStruct = {refreshToken:crypto.randomBytes(64).toString("hex"), expDate: oneWeekInSeconds}
    return refreshTokenStruct
}

export default refreshTokenCreation