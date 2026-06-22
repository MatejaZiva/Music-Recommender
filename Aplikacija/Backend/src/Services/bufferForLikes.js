import sql from '../Config/databaseConnection.js'
export const likeBuffer =  new Map()


let flushing = false
export default function addLike(commentId)
{
    likeBuffer.set(commentId,(likeBuffer.get(commentId) || 0) + 1)
}



export async function insertIntoDatabase()
{
    if(flushing)
        return

    const snapshot = new Map(likeBuffer)
    likeBuffer.clear()
    
    flushing = true
    
    try
    {
        if(snapshot.size === 0)
            return
        //nema potrebe za proveru dal komentar postoji jer ako nema update samo ce da vrati affected rows 0
        const querys = Array.from(snapshot.entries()).map(([commentId, likes])=>
            {
               return sql `update comments 
                set likes = likes + ${likes} 
                where id = ${commentId}`
            })

        await Promise.all(querys)
    }
    catch(err)
    {
        console.log(err)
    }
    finally
    {
        flushing = false
    }
}


setInterval(insertIntoDatabase,50000)