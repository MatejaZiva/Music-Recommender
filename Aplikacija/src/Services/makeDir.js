import fs from 'fs/promises'
import path from 'path'
const dir = path.join("C:","projectData","songs")

async function makeDir(req,res,next)
{
    try
    {   
        let concreteDir = path.join(dir,"1")
        console.log(concreteDir)
        await fs.mkdir(concreteDir,{recursive:true})

        req.artistDir = concreteDir
        next()  
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}

export default makeDir