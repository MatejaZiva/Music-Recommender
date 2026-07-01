    import sql from "../Config/databaseConnection.js"


    export default async function checkIfVisible(req, res, next) 
    {
        
        console.log("provera dal vidim ovu plejlistu")
        console.log(`Trazim plejlistu ${req.params.playlistId} od usera ${req.params.userId}, a ja sam ${req.userId}`)

        try
        {
            let playlist
            if(req.userId === parseInt(req.params.userId,10))
            {
                 [playlist] = await sql `select playlists.id, playlists.name, playlists.visibility, playlists.userid as "ownerId", users.name as "ownerName", pictures.location as "pictureLocation"   
                                            from playlists 
                                            inner join users on users.id = playlists.userid
                                            inner join pictures on playlists.pictureid = pictures.id

                                            where playlists.id = ${req.params.playlistId} and
                                            playlists.userid = ${req.userId} and playlists.removed = ${false}`
            }
            else
            {
                [playlist] = await sql `select playlists.id, playlists.name, playlists.visibility, playlists.userid as "ownerId", users.name as "ownerName", pictures.location as "pictureLocation"
                                        from playlists 
                                        inner join users on users.id = playlists.userid
                                        inner join pictures on playlists.pictureid = pictures.id

                                        where playlists.id = ${req.params.playlistId} and
                                        playlists.userid = ${req.params.userId} and
                                        playlists.removed = ${false} and
                                         (playlists.visibility = 'public' or (playlists.visibility = 'friend' and 
                                         exists (select 1 from friendships where ( (sourceuserid = ${req.userId} and
                                                                                     destuserid = ${req.params.userId}) or
                                                                                  (sourceuserid = ${req.params.userId} and 
                                                                                    destuserid = ${req.userId}) ) and
                                                                                    friendstatus = 'accepted') ))`
            }

            console.log(`Ovo je dobijena plejlista ${playlist}`)
            if(!playlist)
                return res.sendStatus(403)

            req.playlistHeader = playlist
            next()
        }   
        catch(err)
        {
            console.log(err)
            res.sendStatus(500)
        }




    }