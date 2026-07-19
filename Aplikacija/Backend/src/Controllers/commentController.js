import * as commentServices from '../Services/commentServices.js'
import {getIo} from '../webSocket/webSocketInit.js'
import {getUserInfoForNotifications} from '../Services/userServices.js'

import { insertSystemBasedNotification } from '../Services/notificationServices.js'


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
        if(status)
        {
            const [userInfo] = await getUserInfoForNotifications(req.userId)
            const [commentInfo] = await commentServices.getCommentInfo(commentId)
            console.log("Info Usera",userInfo)
            console.log("Info komentara",commentInfo)
            if(req.userId !== commentInfo.userid)
            {
                await insertSystemBasedNotification(req.userId, commentInfo.userid, null, Date.now(), commentInfo.songid, 'comment_like')
                const io = getIo()
                io.to(`user_${commentInfo.userid}`).emit('comment-liked', {type:'comment_like', user: userInfo, commentInfo: commentInfo})
            }
            
        }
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
    if(!req.query.timeStamp || !req.body.lastCommentId || !req.query.sort)
    {
        return res.sendStatus(400)
    }
    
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
        const result = commentServices.removeComment(req.userId, req.typeOfUser, req.params.songId, req.params.commentId)
        
        if(!result)
            return res.sendStatus(403)

        res.sendStatus(200)
    }   
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    } 
}


