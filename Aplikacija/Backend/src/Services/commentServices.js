import sql from '../Config/databaseConnection.js'



export async function insertComment(userId, songId, comment) 
{
    await sql`insert into comments (songid, userid, comment, createdate)
                        values (${songId}, ${userId}, ${comment}, ${Date.now()})`

}


export async function insertLikeComment(userId, commentId, songId)
{
   return await sql`insert into liked_comments (commentid, userid, createdate)
                select id, ${userId}, ${Date.now()}
                from comments 
                where id = ${commentId} and songid = ${songId}
                on conflict (commentid, userid) 
                do update 
                set removed = not liked_comments.removed ,
                createdate = ${Date.now()}
                returning commentid, removed
                `

    
}


export async function getCommentOwner(commentId)
{
    return await sql `select userid from comments where id = ${commentId}`
}


export async function removeLikeComment(userId, commentId) 
{
    await sql `update liked_comments
                set removed = ${true}, createdate = ${Date.now()}
                where commentid = ${commentId} and userid = ${userId} and removed = ${false}`    
}


export async function getIntialListOfCommentsMostLiked(songId, timeStamp)
{
      return await sql` select comments.id, comments.userid, comments.comment, comments.createdate, 
                count(liked_comments.commentid) as "likeCounter", pictures.location as "pictureLocation"

                from comments left join liked_comments on comments.id = liked_comments.commentid
                inner join users on comments.userid = users.id
                inner join pictures on users.pictureid = pictures.id

                where comments.songid = ${songId} and
                comments.removed = ${false} and
                comments.createdate < ${timeStamp} and 
                (liked_comments.removed = ${false} or liked_comments.removed is null) and
                (liked_comments.createdate < ${timeStamp} or liked_comments.createdate is null) 

                group by comments.id, comments.userid, comments.comment, comments.createdate, pictures.location 
                order by count(liked_comments.commentid) desc, comments.id asc
                limit 10
                `
}


export async function showMoreCommentsMostLiked(songId, timeStamp, lastLikeCountComment, lastCommentId)
{

        return await sql` select comments.id, comments.userid, comments.comment, comments.createdate, 
                count(liked_comments.commentid) as "likeCounter", pictures.location as "pictureLocation"

                from comments left join liked_comments on comments.id = liked_comments.commentid
                inner join users on comments.userid = users.id
                inner join pictures on users.pictureid = pictures.id

                where comments.songid = ${songId} and
                comments.removed = ${false} and
                comments.createdate < ${timeStamp} and 
                (liked_comments.removed = ${false} or liked_comments.removed is null) and
                (liked_comments.createdate < ${timeStamp} or liked_comments.createdate is null) and
                
                group by comments.id, comments.userid, comments.comment, comments.createdate, pictures.location 

                having (count(liked_comments.commentid) < ${lastLikeCountComment} or 
                (count(liked_comments.commentid) = ${lastLikeCountComment} and comments.id > ${lastCommentId}))

                order by count(liked_comments.commentid) desc, comments.id asc
                limit 10
                `
}


export async function getIntialListOfCommentsNewest(songId, timeStamp)
{
    return await sql` select comments.id, comments.userid, comments.comment, comments.createdate, 
                count(liked_comments.commentid) as "likeCounter", pictures.location as "pictureLocation"

                from comments left join liked_comments on comments.id = liked_comments.commentid
                inner join users on comments.userid = users.id
                inner join pictures on users.pictureid = pictures.id
                
                where comments.songid = ${songId} and 
                comments.removed = ${false} and
                comments.createdate < ${timeStamp} and 
                (liked_comments.removed = ${false} or liked_comments.removed is null) and
                (liked_comments.createdate < ${timeStamp} or liked_comments.createdate is null)

                group by comments.id, comments.userid, comments.comment, comments.createdate, pictures.location
                order by comments.createdate desc, comments.id asc
                limit 10`

}


export async function showMoreCommentsNewest(songId, timeStamp, lastCreateDate, lastCommentId) 
{
    return await sql `select comments.id, comments.userid, comments.comment, comments.createdate, 
                count(liked_comments.commentid) as "likeCounter", pictures.location as "pictureLocation"
                
                from comments left join liked_comments on comments.id = liked_comments.commentid
                inner join users on comments.userid = users.id
                inner join pictures on users.pictureid = pictures.id

                where comments.songid = ${songId} and 
                comments.removed = ${false} and
                comments.createdate < ${timeStamp} and
                (liked_comments.createdate < ${timeStamp} or liked_comments.createdate is null) and
                (liked_comments.removed = ${false} or liked_comments.removed is null) and
                (comments.createdate < ${lastCreateDate} or (comments.createdate = ${lastCreateDate} and comments.id > ${lastCommentId}))
                
                group by comments.id, comments.userid, comments.comment, comments.createdate, pictures.location
                order by comments.createdate desc, comments.id asc
                limit 10`
}


export async function removeComment(userId, songId, commentId)
{
    await sql`update comments 
            set removed = ${true}, removedate = ${Date.now() + 1000 * 60* 60* 24 * 7}
            where id = ${commentId} and songid = ${songId} and userid = ${userId}`
}