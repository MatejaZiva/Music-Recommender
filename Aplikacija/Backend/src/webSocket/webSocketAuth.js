import jwt from 'jsonwebtoken'



export function webSocketAuth(socket, next)
{

    try
    {
        console.log("Obican socket.hanshage.auth.token", socket.handshake.auth.token)
        console.log("Ovo je test za jwt:", jwt.decode(socket.handshake.auth.token));
        const token = socket.handshake.auth.token
        var decoded = jwt.verify(token, process.env.JWT_SECRET_KEY)

        socket.userId = decoded.id
        console.log("Type of user: "+ decoded.typeofuser)
        socket.typeOfUser = decoded.typeOfUser
        next()
    }
    catch(err)
    {
        if(err instanceof jwt.TokenExpiredError)
        {
            console.log("Al sam ja kod webSocketAuth?")
            console.log("istekao je token")
        }
    }
}