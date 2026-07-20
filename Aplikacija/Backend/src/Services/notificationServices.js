import sql from '../Config/databaseConnection.js'
import hashFunction from '../Config/hashFunction.js'



export async function insertNotifications(followers, artistId, data)
{

    const createdAt = Date.now()
    const values = followers.map(user => ([
        artistId,
        user.userid,
        data,
        createdAt,
        null,
        'custom'
    ]))
    
    //jedan DB poziv ali vise inserts
    await sql`insert into notifications(source_user_id, dest_user_id, message, createdat, entity_id, type_notification)
                values ${sql(values)}`
}


export async function getNotifications(userId, timeStamp)
{
    const TTL = 1000*60*60*24
        const notifications = await sql`select notifications.id as "notificationsId", notifications.source_user_id as "sourceUserId",
        users.name as "sourceUserName", pictures.location as "pictureLocation", notifications.message,  notifications.isread as "isRead",
        notifications.entity_id as "entityId", notifications.type_notification as "notificationType", notifications.createdat as "createdAt"
                from notifications
                inner join users on notifications.source_user_id = users.id
                inner join pictures on users.pictureid = pictures.id
                where notifications.dest_user_id = ${userId} and 
                (notifications.isread = ${false} or (${timeStamp} < notifications.createdat + ${TTL}))
                order by notifications.createdat desc, notifications.id desc
                limit 2`

    if(notifications.length === 0)
        return


    // let hasReadNotification = false
    const ids = notifications.map((x) =>
    {
        return x.notificationsId
    })
    
    const readNotifications = await sql`update notifications
        set isread = ${true}, timeofread = ${Date.now()}
        where id in ${sql(ids)} and isread = ${false}
        returning id`

    console.log("ovo su notfikacije",notifications)

    return {notifications:notifications, timeStamp:timeStamp, readCounter: readNotifications.length}
}


export async function getMoreNotificationsDB(userId, timeStamp, lastCreatedAt, lastId) 
{
    const TTL = 1000*60*60*24
    const notifications = await sql` select notifications.id as "notificationsId", notifications.source_user_id as "sourceUserId",
        users.name as "sourceUserName", pictures.location as "pictureLocation", notifications.message, 
        notifications.entity_id as "entityId", notifications.type_notification as "notificationType", notifications.createdat as "createdAt",
        notifications.isread as "isRead"
        from notifications
        inner join users on notifications.source_user_id = users.id
        inner join pictures on users.pictureid = pictures.id
        where notifications.dest_user_id = ${userId} and 
        (notifications.isread = false or (${timeStamp} < notifications.createdat + ${TTL})) and 
        (notifications.createdat < ${lastCreatedAt} or (notifications.createdat = ${lastCreatedAt} and notifications.id < ${lastId}))
        order by notifications.createdat desc, notifications.id desc
        limit 2`

    if(notifications.length === 0)
        return

    const ids = notifications.map((x) =>
    {
        return x.notificationsId
    })
    

    await sql`update notifications
        set isread = ${true}, timeofread = ${Date.now()}
        where id in ${sql(ids)} and isread = ${false}`

    console.log("ovo su notfikacije",notifications)
    return {notifications: notifications, timeStamp: timeStamp}

    // let notifications
    // let readNotifications
    // const unreadNotifications = await sql` select notifications.id as "notificationsId", notifications.source_user_id as "sourceUserId",
    //             users.name as "sourceUserName", pictures.location as "pictureLocation", notifications.message, 
    //             notifications.entity_id as "entityId", notifications.type_notification as "notificationType", notifications.createdat as "createdAt",
    //             notifications.isread as "isRead"
    //             from notifications
    //             inner join users on notifications.source_user_id = users.id
    //             inner join pictures on users.pictureid = pictures.id
    //             where notifications.dest_user_id = ${userId} and 
    //             notifications.isread = ${false} and notifications.createdat < ${timeStamp} and (notifications.createdat < ${lastCreatedAt} or 
    //             (notifications.createdat = ${lastCreatedAt} and notifications.id > ${lastId}))
    //             order by notifications.createdat desc, notifications.id asc
    //             limit 10`

    // if(unreadNotifications.length < 10)
    // {
    //     const readNotifications = await sql` select notifications.id as "notificationsId", notifications.source_user_id as "sourceUserId",
    //             users.name as "sourceUserName", pictures.location as "pictureLocation", notifications.message, 
    //             notifications.entity_id as "entityId", notifications.type_notification as "notificationType", notifications.createdat as "createdAt",
    //             notifications.isread as "isRead"
    //             from notifications
    //             inner join users on notifications.source_user_id = users.id
    //             inner join pictures on users.pictureid = pictures.id
    //             where notifications.dest_user_id = ${userId} and 
    //             notifications.isread = ${true} and ${timeStamp} < notifications.createdat + ${TTL} and (notifications.createdat < ${lastCreatedAt} or 
    //             (notifications.createdat = ${lastCreatedAt} and notifications.id > ${lastId}))
    //             order by notifications.createdat desc, notifications.id asc
    //             limit ${10 - notifications.length}`

    //     notifications = [...unreadNotifications, ...readNotifications]
    // }
    // else
    //     notifications = unreadNotifications

    // return {notifications: notifications, timeStamp: timeStamp}
}


export async function setNotificationsToRead(notificationId, userId)
{
//eventuralno se poboljsa tako da se dozvoli da moze aki mi salje vise notifikacija pa batch da se pravi
    await sql`update notifications
            set isread = ${true}, timeofread = ${Date.now()}
            where userid = ${userId} and id = ${notificationId} and isread = ${false}`
}


export async function deleteSingeShownNotification(userId, notificationId)
{
    await sql`delete from notifications
            where dest_user_id = ${userId} and id = ${notificationId} and isread = ${true}`
}


export async function deleteAllShownNotifications(userId, notifications)
{
    if(!Array.isArray(notifications))
        notifications = [notifications]
    
    await sql `delete from notifications
            where dest_user_id = ${userId} and id = any(${notifications}) and isread = ${true}`
}
    

export async function getNotificationCount(userId)
{
    return await sql`select count(*)::int as "notificationCount"
                    from notifications
                    where dest_user_id = ${userId} and isread = ${false}`    
}


export async function insertSystemBasedNotification(sourceUserId, destUserId, message, createdAt, entityId, typeOfNotification)
{
    if(Array.isArray(destUserId))
    {
          const values = destUserId.map(user => ([
        sourceUserId,
        user.userid,
        message,
        createdAt,
        null,
        typeOfNotification
        ]))
    

        await sql`insert into notifications(source_user_id, dest_user_id, message, createdat, entity_id, type_notification)
                values ${sql(values)}`

    }
    else
    {
        await sql `insert into notifications (source_user_id, dest_user_id, message, createdat, entity_id, type_notification)
                    values(${sourceUserId}, ${destUserId}, ${message}, ${createdAt}, ${entityId}, ${typeOfNotification})`
    }
}