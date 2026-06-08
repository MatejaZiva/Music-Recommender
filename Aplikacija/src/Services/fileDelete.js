import fs from 'fs/promises'



export default async function deleteFile(filePath)
{
    try
    {
        await fs.unlink(filePath)
        return 204
    }
    catch(err)
    {
        return 500
    }
}