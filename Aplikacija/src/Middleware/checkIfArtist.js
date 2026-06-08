

export default function checkIfArtist(req,res,next)
{
    if(req.typeOfUser !== 'artist')
    {
        res.sendStatus(403)
        return
    }

    next()
}