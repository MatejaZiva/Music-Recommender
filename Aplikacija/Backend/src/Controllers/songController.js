import path from 'path'
import removeDuplicates from '../Services/removeDuplicateFiles.js'
import * as songServices from '../Services/songServices.js'
import {staticDirPath} from '../Config/pathsForUploading.js'
import hmac from '../Config/hmacForTempURL.js'
import { verifySignature } from '../Config/hmacForTempURL.js'
import { sign } from 'crypto'

export async function insertSongIntoDatabase(req,res)
{
    // const filteredFiles = removeDuplicates(req.files)
    try
    {

        if(Array.isArray(req.body.names))
        {
             const songs = req.files.map((filePath,i) =>
                ({
                    path: path.join('songs',req.userId.toString(),filePath.filename.toString()),
                    name: req.body.names[i],
                    genre: req.body.genre[i]
                }))
                
            await songServices.DatabaseInsertArray(songs,req.params.albumId)
        }
        else
        {
            const song = {path: path.join('songs',req.userId.toString(),req.files[0].filename.toString()),
                    name: req.body.names,
                    genre: req.body.genre}
    
            await songServices.DatabaseInsertSingle(song,req.params.albumId)               
        }

    }   
    catch(err)
    {
        console.log(err)
        return res.sendStatus(500)
    }

    res.sendStatus(201)
}


export async function sendSongToClient(req, res) 
{
    try
    {
        console.log("Send to client audio")
        if(Number(req.query.expDate) < Date.now())
            return res.sendStatus(403)

        const tmpQuery = `songId=${req.query.songId}&expDate=${req.query.expDate}`
        const success = verifySignature(tmpQuery, req.query.signature)

        if(success)
        {

            const songLocation = await songServices.getAudioPath(req.query.songId)
            
            if(songLocation.length === 0)
                return res.sendStatus(404)
            
            // console.log(songLocation,staticDirPath)
            console.log(path.join(staticDirPath.toString(),songLocation[0].location.toString()))
            res.sendFile(path.join(staticDirPath.toString(),songLocation[0].location.toString()))
        }
        else
        {
            res.sendStatus(403)
        }
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function makeTempURL(req, res)
{
    try
    {
        const expDate = Date.now() + 30*1000    
        const signature = hmac(`songId=${req.params.songId}&expDate=${expDate}`) 
        const query = `songId=${req.params.songId}&expDate=${expDate}&signature=${signature}`
        res.status(200).json(
            {
                songId: req.params.songId,
                expDate: expDate,
                signature: signature
            })
    
    }
    catch(err)
    {
        res.sendStatus(500)
    }
}