


export default function checkUserType(req, res, next)
{
    if(req.body.typeOfUser === 'artist' || req.body.typeOfUser === 'standard')
    {
        return next()
    }

    res.sendStatus(400)
}