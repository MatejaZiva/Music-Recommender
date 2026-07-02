import * as searchServices from '../Services/searchServices.js'


export async function globalSearch(req, res)
{
    try
    {
        const result = await searchServices.searchQuery(req.userId, req.name)
        console.log(result)
        res.status(200).json(result)

    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function showMoreStandardUsers(req,res)
{
    try
    {
        const moreUsers = await searchServices.getMoreStandardUsers(req.userId, req.name, req.params.prevName, req.params.prevId)
        console.log(moreUsers)
        res.status(200).json(moreUsers)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function showMoreArtists(req,res)
{
    try
    {
        const moreArtist = await searchServices.getMoreArtists(req.userId, req.name, req.params.prevName, req.params.prevFollowersCount, req.params.prevId)
        console.log(moreArtist)
        res.status(200).json(moreArtist)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function showMorePlaylists(req, res)
{
    try
    {
        const playlists = await searchServices.getMorePlaylists(req.userId, req.name, req.params.prevRank, req.params.prevPopularity, req.params.prevId) 

        res.status(200).json(playlists)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function showMoreSongs(req,res)
{
    try
    {
        console.log("SHO MORE SONGS")
        const songs = await searchServices.getMoreSongs(req.userId, req.name, req.params.prevRank, req.params.prevPopularity, req.params.prevId) 
        console.log(songs)
        res.status(200).json(songs)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function showMoreAlbums(req,res)
{
    try
    {
        const albums = await searchServices.getMoreAlbums(req.userId, req.name, req.params.prevName, req.params.prevId) 

        res.status(200).json(albums)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function getTaggedUser(req, res)
{
    try
    {
        const regexName = /^[0-9a-zA-Z_ ]+$/
        const regexTag = /^[0-9]+$/
        const raw = req.query.searchTag

        if(!raw || !raw.includes('#'))
            return res.sendStatus(400)
        
        
        const [name, tag, extra] =raw.trim().split('#').map(s => s.trim());
        
        if(extra)
            return res.sendStatus(400)

        if(!name || ! regexName.test(name) || name.length > 50)
            return res.sendStatus(400)
        
        if(!tag || ! regexTag.test(tag) || tag.length !== 6)
            return res.sendStatus(400)

        const user = await searchServices.getTaggedUser(name,tag)
        console.log(user)
        res.status(200).json(user)

    }   
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    } 
}