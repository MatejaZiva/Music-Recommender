import jwt from 'jsonwebtoken'



export function webSocketAuth(socket, next)
{

    try
    {
        console.log(socket.handshake.auth.token)
        const token = socket.handshake.auth.token
        var decoded = jwt.verify(token, process.env.JWT_SECRET_KEY)

        socket.userId = decoded.id
    }
    catch(err)
    {
        if(err instanceof jwt.TokenExpiredError)
        {
            console.log("istekao je token")
            return res.sendStatus(401)
        }
        return res.sendStatus(500)
    }
}