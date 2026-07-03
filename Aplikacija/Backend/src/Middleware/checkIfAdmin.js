


export default function adminCheck(req, res, next)
{
    if(req.typeOfUser !== 'administrator')
        return res.sendStatus(403)

    next()
}