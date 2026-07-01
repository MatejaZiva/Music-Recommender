import path from 'path'
import removeDuplicates from '../Services/removeDuplicateFiles.js'
import * as songServices from '../Services/songServices.js'
import {staticDirPath} from '../Config/pathsForUploading.js'
import hmac from '../Config/hmacForTempURL.js'
import { verifySignature } from '../Config/hmacForTempURL.js'
import { sign } from 'crypto'



export async function insertSongIntoDatabase(req, res)
{
    try
    {

        if(Array.isArray(req.body.names))
        {
             const songs = req.files.map((filePath,i) =>
                ({
                    name: req.body.names[i],
                    genre: req.body.genre[i],
                    location: path.join('songs',req.userId.toString(),filePath.filename.toString()),
                    albumid: req.params.albumId,
                    orderinalbum: i + 1,
                    lyrics: req.body.lyrics?.[i] || null
                }))
                
            await songServices.DatabaseInsertArray(songs)
        }
        else
        {
            const song = {path: path.join('songs',req.userId.toString(),req.files[0].filename.toString()),
                    location: req.body.names,
                    genre: req.body.genre,
                    lyrics: req.body.lyrics || null
                }
    
            await songServices.DatabaseInsertSingle(song,req.params.albumId)               
        }



        res.sendStatus(201)
    }   
    catch(err)
    {
        return res.sendStatus(500)
    }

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


export function makeTempURL(req, res)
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


export async function getSongCard(req, res) 
{
    try
    {
        const [songCard] = await songServices.getCard(req.userId, req.params.songId)

        songCard.songLiked = null
        songCard.songFavorited = null
        
        if(req.typeOfUser === 'standard')
        {
            const [isLike, isFav] = await songServices.checkIfSongLikedOrFavorited(req.userId, req.params.songId)

            if(isLike)
                songCard.songLiked = true
            else
                songCard.songLiked = false

            if(isFav)
                songCard.songFavorited = true
            else
                songCard.songFavorited = false
        }

        res.send(200).json(songCard)
    }   
    catch(err)
    {
        res.sendStatus(500)
    } 
}
