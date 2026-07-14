


export default function checkUserType(req, res, next)
{
    if(req.typeOfUser === 'artist' || req.typeOfUser === 'standard')
    {
        return next()
    }

    res.sendStatus(400)
}