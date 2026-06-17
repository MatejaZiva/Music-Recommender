import crypto from 'crypto'

export function refreshTokenCreation()
{
    let oneWeekInMiliSeconds = 1000000000
    let refreshTokenStruct = {refreshToken:crypto.randomBytes(64).toString("hex"), maxAge:oneWeekInMiliSeconds}
    return refreshTokenStruct
}

export default refreshTokenCreation