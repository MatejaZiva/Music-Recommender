
export default function checkIfStandardUser(req, res, next)
{
    if(req.typeOfUser !== 'standard')
        return res.sendStatus(400)

    next()
}