import path from 'path'
import removeDuplicates from '../Services/removeDuplicateFiles.js'
import * as songServices from '../Services/songServices.js'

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