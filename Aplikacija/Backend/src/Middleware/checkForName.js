
export default function checkIfNameAllowed(req, res, next)
{
    console.log(req.body)
    if( !req.body || !req.body.name)
    {
        console.log("nema body")
        return res.sendStatus(400)
    }

    console.log("OVO JE CHECK INF NAME ALLOWED")
    console.log(req.body)
    //^ - pocetak, $ - kraj, [] - bilo koji od ovih, + - jedan ili vise karaktera
    const regex = /^[0-9a-zA-Z_ '-;",.]+$/

    req.name = req.body.name.trim()
    console.log(req.name)
    if(!regex.test(req.name) || req.name.length < 3)
    {
        console.log("Nisi proso regex test")
        return res.sendStatus(400)
    }

    next()
}