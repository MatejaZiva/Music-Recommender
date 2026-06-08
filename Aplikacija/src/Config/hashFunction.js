import crypto from 'crypto'

export function hashFunction(data)
{
    return crypto.createHash('sha256').update(data).digest('hex')
}

export default hashFunction