

export default async function checkUserTypeForUserCreation(req, res, next) 
{

    if(req.body.typeOfUser === 'standard' || req.body.typeOfUser === 'artist')
        return next()
        
    return res.sendStatus(400)
}