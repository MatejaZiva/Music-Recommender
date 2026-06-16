import fs from 'fs/promises'
import path from 'path'
import { songsDir } from '../Config/pathsForUploading.js'
async function makeDir(req,res,next)
{
    try
    {   
        let concreteDir = path.join(songsDir,req.userId.toString())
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