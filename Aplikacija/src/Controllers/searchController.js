import * as searchServices from '../Services/searchServices.js'




//?query=nestonesto
export async function globalSearch(req, res)
{
    try
    {
        const result = await searchServices.searchQuery(req.name)
        console.log(result)
        res.status(200).json(result)

    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function showMoreUsers(req,res)
{
    try
    {
        const moreUsers = await searchServices.getMoreUsers(req.name, req.params.prevName, req.params.prevId)
        console.log(moreUsers)
        res.status(200).json(moreUsers)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function showMorePlaylists(req,res)
{
    try
    {
        const playlists = await searchServices.getMorePlaylists(req.name, req.params.prevName, req.params.prevId) 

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
        const songs = await searchServices.getMoreSongs(req.name, req.params.prevName, req.params.prevId) 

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
        const albums = await searchServices.getMoreAlbums(req.name, req.params.prevName, req.params.prevId) 

        res.status(200).json(albums)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}