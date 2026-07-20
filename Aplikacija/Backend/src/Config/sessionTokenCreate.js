import jwt from "jsonwebtoken"


export function sessionTokenCreate(payload)
{
    let jwtString = jwt.sign(payload,process.env.JWT_SECRET_KEY,{expiresIn: "10s"})
    console.log("Ovo je test za jwt:",jwt.decode(jwtString));
    return "Bearer " + jwtString
}

export default sessionTokenCreate



