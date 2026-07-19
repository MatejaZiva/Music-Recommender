
export default function checkIfNameAllowed(req, res, next)
{
    if( !req.body || !req.body.name)
    {
        return res.sendStatus(400)
    }

    //^ - pocetak, $ - kraj, [] - bilo koji od ovih, + - jedan ili vise karaktera
    const regex = /^[0-9a-zA-Z_'"-,.&() ]+$/

    req.name = req.body.name.trim()
    if(!regex.test(req.name) || req.name.length < 3)
    {
        console.log("This name is not allowed",req.name)
        return res.sendStatus(400)
    }

    next()
}