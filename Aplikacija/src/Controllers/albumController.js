import  deleteFile  from '../Services/fileDelete.js'
import * as albumServices from '../Services/albumServices.js'
import * as pictureServices from '../Services/pictureServices.js'



export async function createAlbum(req,res)
{
    //AKI DODAO
    console.log("FILE:", req.file);
    console.log("BODY:", req.body);
    console.log("USER:", req.userId);
    //AKI DODAO
    let pictureId
    try
    {
        console.log(req.file.path)
        pictureId = await pictureServices.insertPictureIntoDatabase(req.file.path)
    }
    catch(err)
    {
        console.log(err)
        return res.status(500).json({message:"Database has"})
    }

    let albumId
    try
    {
        albumId = await albumServices.insertAlbumIntoDatabase(req.body.name, req.userId, pictureId)
    }
    catch(err)
    {
        const statusFromDelete =  await deleteFile(req.file.destination)
        //treab se i brise iz baze
        let message = "Deletion has succeeded"
        if(statusFromDelete === 500) 
            message = "Deletion has failed"

        return res.status(500).json({message: message})
    }

    res.status(201).json({albumId:albumId})
}


export async function publish(req,res)
{

    let succeeded
    try
    {
        succeeded = await albumServices.changePublishStatusDatabase(req.userId, req.params.albumId)
    }
    catch(err)
    {
        return res.sendStatus(500)
    }

    if(succeeded.length === 0)
    {
        return res.sendStatus(204)
    }

    //treba za notifikacije se postavi 
    res.sendStatus(200)
}