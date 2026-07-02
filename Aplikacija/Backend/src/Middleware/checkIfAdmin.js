


export default function adminCheck(req, res, next)
{
    if(req.typeOfUser !== 'admin')
        return res.sendStatus(403)

    next()
}