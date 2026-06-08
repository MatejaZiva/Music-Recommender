import multer from 'multer'
import path from 'path'




const storage = multer.diskStorage(
    {
        destination: function (req,file,destDir)
        {
            try
            {
                destDir(null,req.artistDir)
            }
            catch(err)
            {
                console.log(err)
            }
        
        }
        ,
        filename: function (req,file,nameOfUploadedFile)
        {
            try
            {
                const extension = path.extname(file.originalname)
                console.log(extension)
                const base = path.basename(file.originalname,extension).slice(0,40)
                console.log(base)
                const noSpaces = base.replaceAll(' ','_')
                console.log(noSpaces)
                const uniqueFileName = `${noSpaces}-${Math.floor(Date.now()/1000)}${extension}`
                console.log(uniqueFileName)
                nameOfUploadedFile(null,uniqueFileName)
            }
            catch(err)
            {
                console.log(err)
            }
        }
     })


const _100MB = 100*1024*1024
const limits = {fileSize: _100MB, files: 10}


const filter = (req,file,checkIfFileAllowed)=>
    {
        const allowedMimeType = ['audio/mpeg','audio/wav']
        const allowedExtenstions = ['.mp3','.wav']
        
        const extension = path.extname(file.originalname).toLowerCase()

        if(!allowedMimeType.includes(file.mimetype))
        {
            return checkIfFileAllowed(null,false)
        }
        
        if(!allowedExtenstions.includes(extension))
        {
            return checkIfFileAllowed(null,false)
        }

        checkIfFileAllowed(null,true)
    }

    
const upload = multer({fileFilter: filter ,storage: storage, limits: limits})

const uploadFunction = upload.array("songs",10)

export default uploadFunction