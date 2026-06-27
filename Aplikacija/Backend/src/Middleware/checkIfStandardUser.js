
export default function checkIfStandardUser(req, res, next)
{
    if(req.typeOfUser !== 'standard')
        return res.sendStatus(400)

    console.log("JA SAM STANDARDNI USER "+req.userId)
    next()
}