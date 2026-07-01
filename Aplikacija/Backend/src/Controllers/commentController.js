import * as commentServices from '../Services/commentServices.js'
import {getIo} from '../webSocket/webSocketInit.js'
import {getUserForFriendWebSocket} from '../Services/userServices.js'



export async function postComment(req, res)
{
    if(req.body.comment.length > 250)
        return res.sendStatus(400)

    try
    {
        await commentServices.insertComment(req.userId, req.params.songId, req.body.comment)
        res.sendStatus(200)
    }
    catch(err)
    {
        if(err.code === '23503')
        {
            //ovaj FK ne postoji koji oces insert
            return res.sendStatus(404)
        }
        res.sendStatus(500)
    }
}


export async function likeComment(req, res) 
{
    try
    {
        const [commentId, status] = await commentServices.insertLikeComment(req.userId, req.params.commentId, req.params.songId)
        // if(success.removed === 'false')
        // {

        //     // const userInfo = await getUserForFriendWebSocket(req.userId)
        //     // const [commentOwner] = await commentServices.getCommentOwner(commentId.commentid)

        //     // //id ko je lajkovao, njegova slika, poruka , koji commentid
        //     // const io = getIo()
        //     // io.to(`user_${commentId.userid}`).emit('comment-liked',)
            
        // }
        res.status(200).json({removed: status.removed})
    }
    catch(err)
    {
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
    if(!req.query.sort || !req.body.timeStamp)
    {
        console.log("NEMA QUERY PARAMETAR ILI NEMA TIME STAMP")
        return res.sendStatus(400)
    }

    try
    {
        let comments
        if(req.query.sort === 'mostLiked')
            comments = await commentServices.getIntialListOfCommentsMostLiked(req.params.songId, req.body.timeStamp)
        else if(req.query.sort === 'newest')
            comments = await commentServices.getIntialListOfCommentsNewest(req.params.songId, req.body.timeStamp)
        else
            return res.sendStatus(400)

        res.status(200).json(
            {
                comments: comments,
                timeStamp: req.body.timeStamp
            })
    }
    catch(err)
    {
        res.sendStatus(500)
    }
    
}



export async function showMoreComments(req, res) 
{
    if(!req.body.timeStamp || !req.body.lastCommentId || !req.query.sort)
    {
        console.log("Nema timestamp  ili lastCommentId ili nema sort ")
        return res.sendStatus(400)
    }
    try
    {
        let comments
        if(req.query.sort === 'mostLiked' &&  req.body.lastLikeCountComment)
            comments = await commentServices.showMoreCommentsMostLiked(req.params.songId, req.body.timeStamp, req.body.lastLikeCountComment, req.body.lastCommentId)
        else if(req.query.sort === 'newest' && req.body.lastCreateDate)
            comments = await commentServices.showMoreCommentsNewest(req.params.songId, req.body.timeStamp, req.body.lastCreateDate, req.body.lastCommentId)
        else
            return res.sendStatus(400)

        res.status(200).json(
            {
                comments: comments,
                timeStamp: req.body.timeStamp,
            })
    }
    catch(err)
    {
        res.sendStatus(500)
    }
    
}


export async function deleteComment(req, res) 
{
    if(req.typeOfUser === 'artist')
        return res.sendStatus(403)

    try
    {
        commentServices.removeComment(req.userId, req.params.songId, req.params.commentId)
        res.sendStatus(200)
    }   
    catch(err)
    {
        res.sendStatus(500)
    } 
}


