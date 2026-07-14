import jwt from 'jsonwebtoken'



export function webSocketAuth(socket, next)
{

    try
    {
        const token = socket.handshake.auth.token
        var decoded = jwt.verify(token, process.env.JWT_SECRET_KEY)

        socket.userId = decoded.id
        socket.typeOfUser = decoded.typeOfUser
        next()
    }
    catch(err)
    {
        if(err instanceof jwt.TokenExpiredError)
        {
            // console.log("Al sam ja kod webSocketAuth?")
        }
    }
}