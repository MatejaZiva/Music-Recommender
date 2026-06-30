
export default function queryCheck(req, res, next)
{
    const name = req.query.name?.trim()
    const regex = /^[0-9a-zA-Z_'"-,.&() ]+$/

    if(!name || name.length < 3)
    {
        return res.sendStatus(400)
    }
    
    if(name.length > 50)
    {
        return res.status(400).json({"lengthLong":true,"invalidCharacters":false})
    }

    if(!regex.test(name))
    {
        return res.status(400).json({"lengthLong":false,"invalidCharacters":true})
    }
    
    console.log("QUERY CHECK")
    req.name = name
    next()
}