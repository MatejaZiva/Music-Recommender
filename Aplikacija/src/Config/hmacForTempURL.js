import crypto from 'crypto'



export default function hmac(data)
{
    return crypto.createHmac('sha256',process.env.SECRETHMAC).update(data).digest('hex')
}


export function verifySignature(payload, signature)
{
    if(hmac(payload) === signature)
        return true
    else
        return false
}

