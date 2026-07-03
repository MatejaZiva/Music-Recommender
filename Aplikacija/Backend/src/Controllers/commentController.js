import * as commentServices from '../Services/commentServices.js'
import {getIo} from '../webSocket/webSocketInit.js'
import {getUserForFriendWebSocket} from '../Services/userServices.js'



export async function postComment(req, res)
{
    if(!req.body || !req.body.comment, req.body.comment.length > 250)
        return res.sendStatus(400)

    try
    {
        await commentServices.insertComment(req.userId, req.params.songId, req.body.comment)
        res.sendStatus(200)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function likeComment(req, res) 
{
    try
    {
        const [result] = await commentServices.insertLikeComment(req.userId, req.params.commentId, req.params.songId)
        const commentId = result.commentid
        const status = !result.removed
        // if(success.removed === 'false')
        // {

        //     // const userInfo = await getUserForFriendWebSocket(req.userId)
        //     // const [commentOwner] = await commentServices.getCommentOwner(commentId.commentid)

        //     // //id ko je lajkovao, njegova slika, poruka , koji commentid
        //     // const io = getIo()
        //     // io.to(`user_${commentId.userid}`).emit('comment-liked',)
            
        // }
        console.log("Ovo je status lajka", status)
        res.status(200).json({removed: status.removed})
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function unlikeComment(req, res)
{
    try
    {
        await commentServices.removeLikeComment(req.userId, req.params.commentId, req.params.songId)
        res.sendStatus(200)
    }
    catch(err)
    {
        res.sendStatus(500)
    }
}

//?sort=mostliked
export async function initialListOfComments(req, res) 
{
    if(!req.query.sort || !req.query.timeStamp)
    {
        console.log("NEMA QUERY PARAMETAR ILI NEMA TIME STAMP")
        return res.sendStatus(400)
    }

    try
    {
        let comments
        if(req.query.sort === 'mostLiked')
            comments = await commentServices.getIntialListOfCommentsMostLiked(req.userId, req.params.songId, req.query.timeStamp)
        else if(req.query.sort === 'newest')
            comments = await commentServices.getIntialListOfCommentsNewest(req.userId, req.params.songId, req.query.timeStamp)
        else
            return res.sendStatus(400)

        res.status(200).json(
            {
                comments: comments,
                timeStamp: req.query.timeStamp
            })
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
    
}



export async function showMoreComments(req, res) 
{
    console.log("SHOW MORE SAM USO")
    if(!req.query.timeStamp || !req.body.lastCommentId || !req.query.sort)
    {
        console.log("Nema timestamp  ili lastCommentId ili nema sort ")
        return res.sendStatus(400)
    }
    console.log("OVO JE PROVERA ZA SHOW MORE COMMENTS",req.query.timeStamp ,req.body.lastCommentId, req.query.sort)
    try
    {
        let comments
        if(req.query.sort === 'mostLiked' &&  req.body.lastLikeCountComment)
            comments = await commentServices.showMoreCommentsMostLiked(req.userId, req.params.songId, req.query.timeStamp, req.body.lastLikeCountComment, req.body.lastCommentId)
        else if(req.query.sort === 'newest' && req.body.lastCreateDate)
            comments = await commentServices.showMoreCommentsNewest(req.userId, req.params.songId, req.query.timeStamp, req.body.lastCreateDate, req.body.lastCommentId)
        else
            return res.sendStatus(400)

        res.status(200).json(
            {
                comments: comments,
                timeStamp: req.query.timeStamp,
            })
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
    
}


export async function deleteComment(req, res) 
{

    try
    {
        const [result] = commentServices.removeComment(req.userId, req.params.songId, req.params.commentId)
        
        if(!result)
            return res.sendStatus(403)

        res.sendStatus(200)
    }   
    catch(err)
    {
        res.sendStatus(500)
    } 
}


