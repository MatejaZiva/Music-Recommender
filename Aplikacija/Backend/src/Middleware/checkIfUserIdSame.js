

export default async function checkIfSameUserId(req, res, next) 
{
    if(req.userId === req.params.userId)
        return res.sendStatus(400)
    
    next()
}