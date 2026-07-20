import sql from '../Config/databaseConnection.js'



async function addLikedCommentCheck(userId, comments)
{
      if(comments.length === 0)
            return null

        
        const commentIds = comments.map(comment => comment.id)
        const userLikes = await sql `select commentid 
                                    from liked_comments 
                                    where userid = ${userId} and
                                    commentid IN ${sql(commentIds)} and
                                    removed = ${false}`

        const commentIdSet = new Set()

        userLikes.forEach(userLike => {
            commentIdSet.add(parseInt(userLike.commentid));
            })

        const allCommentData = comments.map( comment=>({
                id: comment.id,
                userid: comment.userid,
                comment: comment.comment,
                createdate: comment.createdate,
                name: comment.name,
                likeCounter: comment.likeCounter,
                pictureLocation: comment.pictureLocation,
                isLiked: commentIdSet.has(comment.id) 
        }))

        return allCommentData
}


export async function insertComment(userId, songId, comment) 
{
    await sql`insert into comments (songid, userid, comment, createdate)
                        select songs.id, ${userId}, ${comment}, ${Date.now()}
                        from songs
                        inner join albums on songs.albumid = albums.id
                        where albums.published = ${true} and songs.id= ${songId}`

}


export async function insertLikeComment(userId, commentId, songId)
{

   return await sql`insert into liked_comments (commentid, userid, createdate)
                select comments.id, ${userId}, ${Date.now()}
                from comments
                inner join songs on comments.songid = songs.id 
                inner join albums on albums.id = songs.albumid
                where comments.id = ${commentId} and 
                comments.songid = ${songId} and
                albums.published = ${true}
                on conflict (commentid, userid) 
                do update 
                set removed = not (select removed from liked_comments where commentid = ${commentId} and userid = ${userId}),
                createdate = ${Date.now()}
                returning liked_comments.commentid, liked_comments.removed
                `
}


export async function getCommentInfo(commentId)
{
    return await sql `select userid, songid, comment from comments where id = ${commentId}`
}


export async function removeLikeComment(userId, commentId) 
{
    await sql `update liked_comments
                set removed = ${true}, createdate = ${Date.now()}
                where commentid = ${commentId} and userid = ${userId} and removed = ${false}`    
}


export async function getIntialListOfCommentsMostLiked(userId, songId, timeStamp)
{

    console.log(userId, songId, timeStamp)
      const comments = await sql` select comments.id, comments.userid, comments.comment, comments.createdate, users.name,
                                count(liked_comments.commentid) as "likeCounter", pictures.location as "pictureLocation"
                            from comments 
                            left join liked_comments on comments.id = liked_comments.commentid and
                                                                      liked_comments.removed = false and
                                                                      liked_comments.createdate < ${timeStamp}

                            inner join users on comments.userid = users.id
                            inner join pictures on users.pictureid = pictures.id
                            inner join songs on songs.id = comments.songid
                            inner join albums on albums.id = songs.albumid

                            where albums.published = ${true} and
                                 comments.songid = ${songId} and
                                 comments.removed = ${false} and
                                 comments.createdate < ${timeStamp}
                            group by comments.id, comments.userid, comments.comment, comments.createdate, users.name, pictures.location 

                            order by
                                count(liked_comments.commentid) desc, comments.id asc
                            limit 2
                `
        console.log(comments)
        return addLikedCommentCheck(userId, comments)
}


export async function showMoreCommentsMostLiked(userId, songId, timeStamp, lastLikeCountComment, lastCommentId)
{

        const comments = await sql` select comments.id, comments.userid, comments.comment, comments.createdate, users.name, 
                        count(liked_comments.commentid) as "likeCounter", pictures.location as "pictureLocation"

                        from comments left join liked_comments on comments.id = liked_comments.commentid and
                                                                                liked_comments.removed = ${false} and
                                                                                liked_comments.createdate < ${timeStamp}

                        inner join users on comments.userid = users.id
                        inner join pictures on users.pictureid = pictures.id
                        inner join songs on songs.id = comments.songid
                        inner join albums on albums.id = songs.albumid

                        where albums.published = ${true} and
                        comments.songid = ${songId} and
                        comments.removed = ${false} and
                        comments.createdate < ${timeStamp}

                        group by users.name, comments.id, comments.userid, comments.comment, comments.createdate, pictures.location 

                        having count(liked_comments.commentid) < ${lastLikeCountComment} or 
                        count(liked_comments.commentid) = ${lastLikeCountComment} and comments.id > ${lastCommentId}

                        order by count(liked_comments.commentid) desc, comments.id asc
                        limit 2
                        `
        console.log(comments)
        

        return addLikedCommentCheck(userId, comments)

}


export async function getIntialListOfCommentsNewest(userId, songId, timeStamp)
{
    const comments = await sql` select comments.id, comments.userid, comments.comment, comments.createdate, 
                        count(liked_comments.commentid) as "likeCounter", pictures.location as "pictureLocation", users.name

                        from comments 
                        left join liked_comments on comments.id = liked_comments.commentid and
                                                                liked_comments.removed = ${false} and
                                                                liked_comments.createdate < ${timeStamp}

                        inner join users on comments.userid = users.id
                        inner join pictures on users.pictureid = pictures.id
                        inner join songs on songs.id = comments.songid
                        inner join albums on albums.id = songs.albumid

                        where albums.published = ${true} and
                        albums.removed = ${false} and
                        comments.songid = ${songId} and 
                        comments.createdate < ${timeStamp} and
                        comments.removed = ${false}

                        group by users.name, comments.id, comments.userid, comments.comment, comments.createdate, pictures.location
                        order by comments.createdate desc, comments.id asc
                        limit 2`
        console.log(comments)
    
     return addLikedCommentCheck(userId, comments)
}


export async function showMoreCommentsNewest(userId, songId, timeStamp, lastCreateDate, lastCommentId) 
{
    const comments = await sql `select comments.id, comments.userid, comments.comment, comments.createdate, 
                        count(liked_comments.commentid) as "likeCounter", pictures.location as "pictureLocation", users.name
                        
                        from comments
                        left join liked_comments on comments.id = liked_comments.commentid and
                                                                liked_comments.removed = ${false} and
                                                                liked_comments.createdate < ${timeStamp}

                        inner join users on comments.userid = users.id
                        inner join pictures on users.pictureid = pictures.id
                        inner join songs on songs.id = comments.songid
                        inner join albums on albums.id = songs.albumid

                        where albums.published = ${true} and 
                        comments.songid = ${songId} and 
                        comments.removed = ${false} and
                        comments.createdate < ${timeStamp} and
                        (comments.createdate < ${lastCreateDate} or (comments.createdate = ${lastCreateDate} and 
                        comments.id > ${lastCommentId}))
                        
                        group by users.name, comments.id, comments.userid, comments.comment, comments.createdate, pictures.location
                        order by comments.createdate desc, comments.id asc
                        limit 2`
        console.log(comments)

    return addLikedCommentCheck(userId, comments)
}


export async function removeComment(userId, typeOfUser, songId, commentId)
{

    if(typeOfUser === 'standard')
    {
        return await sql`update comments 
            set removed = ${true}, removedate = ${Date.now() + 1000 * 60* 60* 24 * 7}
            where id = ${commentId} and songid = ${songId} and userid = ${userId}
            returning id`
    }

    if(typeOfUser === 'artist')
    {
        return await sql`update comments 
            set removed = ${true}, removedate = ${Date.now() + 1000 * 60* 60* 24 * 7}
            from songs
            inner join albums on albums.id = songs.albumid
            where comments.id = ${commentId} and 
            comments.songid = ${songId} and 
            (comments.userid = ${userId} or albums.artistid = ${userId})
            returning comments.id`
    }

}

