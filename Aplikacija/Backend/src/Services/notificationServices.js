import { use } from 'react'
import sql from '../Config/databaseConnection.js'


export async function insertNotifications(users, artistId, data)
{

    //soureUserId, destUserId, entityId (kada klikne na notifikaciju gde ide), pictureid od sourceUser-a, 
    // tip notifikacije, kad je napravljen
   const createdAt = Date.now()
   const values =  users.map( user =>
        [
            user.userid,
            user.artistId,
            data,
            createdAt
        ])
    
    console.log("Insert notifactions")
    console.log(values)
    //jedan DB poziv ali vise inserts
    await sql`insert into notifications (userid, artistid, data, createdat)
                values(${sql(values)})`
}


export async function getNotifications(userId)
{
    const TTL = 1000*60*60*24


        return await sql `with _ as (update notifications
                        set isread = ${true}, timeofread = ${Date.now()} 
                        where userid = ${userId} and isread = ${false})
                        select notifications.id, notifications.data, notifications.createdat, users.name, pictures.location as "pictureLocation" 
                        from notifications inner join users on notifications.artistid = users.id
                        inner join pictures on users.pictureid = pictures.id
                        where notifications.userid = ${userId} and (notifications.timeofread + ${TTL}) > ${Date.now()}
                        order by notifications.createdat desc, notifications.id asc`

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
            where userid = ${userId} and notificationid = ${notificationId} and isread = ${true}`
}


export async function deleteAllShownNotifications(userId, notifications)
{
    await sql `delete from notifications
            where userid = ${userId} and notificationid = any(${notifications}) and isread = ${true}`
}
    


export async function getNotificationCount(userId)
{
    return await sql`select count(*)::int as "notificationCount"
                    from notifications
                    where userid = ${userId} and isread = false`    
}