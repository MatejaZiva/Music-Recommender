


export default function logging(req, res, next)
{

    
    if(req.originalUrl === '/favicon.ico')
        return 

    console.log(`[${new Date().toTimeString().slice(0,8)}]`)
    console.log("The originalURL: ", req.originalUrl)
    console.log("The method used: ", req.method)

    if(req.body)
    {
        console.log("The body:", req.body)
    }
    console.log()
    next()
}