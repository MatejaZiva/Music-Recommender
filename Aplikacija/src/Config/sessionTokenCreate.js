import jwt from "jsonwebtoken"


export function sessionTokenCreate(payload)
{
    let jwtString = jwt.sign(payload,process.env.JWT_SECRET_KEY,{expiresIn: "30m"})
    return "Bearer " + jwtString
}

export default sessionTokenCreate



