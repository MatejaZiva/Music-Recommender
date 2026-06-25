    import sql from "../Config/databaseConnection.js"


    export default async function checkIfVisible(req, res, next) 
    {
        try
        {
            const [playlist] = await sql `select playlists.visibility
                                        from playlists
                                        where id = ${req.params.playlistId} and
                                        userid = ${req.params.userId} and
                                        visibility <> 'private'
                                        and (visibility = 'public' or exists (select 1 from friendships
                                            where ( (sourceuserid = ${req.userId} and destuserid = ${req.params.userId}) or
                                                    (sourceuserid = ${req.params.userId} and destuserid = ${req.userId}) ) and
                                                    friendstatus = 'accepted') )`
            
            if(!playlist)
                return res.sendStatus(403)

            next()
        }   
        catch(err)
        {
            res.sendStatus(500)
        }




    }