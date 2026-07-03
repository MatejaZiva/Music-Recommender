import sql from '../Config/databaseConnection.js'



async function addLikedCommentCheck(userId, comments)
{
      if(comments.length === 0)
        {
            console.log("ZASTO SI PRAZAN")
            return
        }

        
        const commentIds = comments.map(comment => comment.id)
        console.log(commentIds)
        const userLikes = await sql `select commentid 
                                    from liked_comments 
                                    where userid = ${userId} and
                                    commentid IN ${sql(commentIds)} and
                                    removed = ${false}`

        const commentIdSet = new Set()

        userLikes.forEach(userLike => {
            commentIdSet.add(parseInt(userLike.commentid));
            })

        console.log("Ovo su userLikes set", commentIdSet)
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

        console.log(allCommentData)
        return allCommentData
}


export async function insertComment(userId, songId, comment) 
{
    console.log("JA SAM INSERT I DESAVAM SE VISE PUTA")
    await sql`insert into comments (songid, userid, comment, createdate)
                        select songs.id, ${userId}, ${comment}, ${Date.now()}
                        from songs
                        inner join albums on songs.albumid = albums.id
                        where albums.published = ${true} and songs.id= ${songId}
                        `

}


export async function insertLikeComment(userId, commentId, songId)
{
    console.log("JA SAM INSERT I DESAVAM SE VISE PUTA")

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


export async function getIntialListOfCommentsMostLiked(userId, songId, timeStamp)
{

    console.log(userId, songId, timeStamp)
      const comments = await sql` SELECT 
                                comments.id, 
                                comments.userid, 
                                comments.comment, 
                                comments.createdate, 
                                users.name,
                                COUNT(liked_comments.commentid) AS "likeCounter", 
                                pictures.location AS "pictureLocation"
                            FROM comments 
                            LEFT JOIN liked_comments ON comments.id = liked_comments.commentid
                                AND liked_comments.removed = false
                                AND liked_comments.createdate < ${timeStamp}
                            INNER JOIN users ON comments.userid = users.id
                            INNER JOIN pictures ON users.pictureid = pictures.id
                            INNER JOIN songs ON songs.id = comments.songid
                            INNER JOIN albums ON albums.id = songs.albumid
                            WHERE 
                                albums.published = ${true}  
                                AND comments.songid = ${songId} 
                                AND comments.removed = ${false} 
                                AND comments.createdate < ${timeStamp}
                            GROUP BY 
                                comments.id, 
                                comments.userid, 
                                comments.comment, 
                                comments.createdate, 
                                users.name, 
                                pictures.location -- Sve ove kolone moraju biti ovde jer su gore u SELECT-u!
                            ORDER BY 
                                COUNT(liked_comments.commentid) DESC, 
                                comments.id ASC
                            LIMIT 2;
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

                        where 
                        albums.published = ${true} and
                        albums.removed = ${false} and
                        comments.songid = ${songId} and 
                        comments.createdate < ${timeStamp}

                        group by users.name, comments.id, comments.userid, comments.comment, comments.createdate, pictures.location
                        order by comments.createdate desc, comments.id asc
                        limit 2`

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
                        (comments.createdate < ${lastCreateDate} or (comments.createdate = ${lastCreateDate} and comments.id > ${lastCommentId}))
                        
                        group by users.name, comments.id, comments.userid, comments.comment, comments.createdate, pictures.location
                        order by comments.createdate desc, comments.id asc
                        limit 2`

    return addLikedCommentCheck(userId, comments)
}


export async function removeComment(userId, songId, commentId)
{
    await sql`update comments 
            set removed = ${true}, removedate = ${Date.now() + 1000 * 60* 60* 24 * 7}
            where id = ${commentId} and songid = ${songId} and userid = ${userId}`
}