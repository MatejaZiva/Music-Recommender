
import removeDuplicates from '../Services/removeDuplicateFiles.js'
import * as songServices from '../Services/songServices.js'

export async function insertSongIntoDatabase(req,res)
{
    // const filteredFiles = removeDuplicates(req.files)

    //provera ako je single znaci dal je array

    const songs = req.files.map((filePath,i) =>
    ({
        path: filePath.path,
        name: req.body.names[i],
        genre: req.body.genre[i]
    }))

    try
    {
        await songServices.DatabaseInsert(songs,req.params.albumId)
    }
    catch(err)
    {
        console.log(err)
        return res.sendStatus(500)
    }

    res.sendStatus(201)
}