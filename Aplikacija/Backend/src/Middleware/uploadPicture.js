import multer from 'multer'
import path from 'path'
import { pictureDir } from '../Config/pathsForUploading.js'


const storage = multer.diskStorage(
    {

        destination: function (req, file, dirLocation)
        {
            dirLocation(null,pictureDir)
        },
        
        filename: function (req,file,nameOfUploadedFile)
        {
            const extension = path.extname(file.originalname)
            console.log(extension)
            const base = path.basename(file.originalname,extension).slice(0,40)
            console.log(base)
            const noSpaces = base.replaceAll(' ','_')
            console.log(noSpaces)
            const uniqueFileName = `${noSpaces}-${Math.floor(Date.now()/1000)}${extension}`
            req.uniqueFileName = uniqueFileName
            console.log(uniqueFileName)
            nameOfUploadedFile(null,uniqueFileName)
        }
    }
)


const filter = function(req,file,cb)
{
    const allowedExtensions = ['.png','.jpg','.jpeg']
    const allowedMimeType = ['image/png','image/jpeg','image/jpg']
    const extension = path.extname(file.originalname).toLowerCase()
    
    if(!allowedExtensions.includes(extension))
    {
        return cb(null,false)
    }

    if(!allowedMimeType.includes(file.mimetype))
    {
            return cb(null,false)
    }

    cb(null,true)
}

const _10MB = 10*1024*1024 
const limit = {fileSize: _10MB, files: 1}


const upload = multer({fileFilter: filter ,storage: storage, limit: limit})


const uploadFunction = upload.single('picture')


export default uploadFunction