
export default function queryCheck(req, res, next)
{

    const name = req.query.name?.trim()
    const regex = /^[0-9a-zA-Z_]+$/

    if(!name || name.length < 3 || name.length > 50 || !regex.test(name))
    {
        return res.sendStatus(400)
    }


    req.name = name
    next()
}