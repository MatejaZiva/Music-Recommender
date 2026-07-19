import path from 'path'
import removeDuplicates from '../Services/removeDuplicateFiles.js'
import * as songServices from '../Services/songServices.js'
import {staticDirPath} from '../Config/pathsForUploading.js'
import hmac from '../Config/hmacForTempURL.js'
import { verifySignature } from '../Config/hmacForTempURL.js'
import { sign } from 'crypto'
import {getIntialListOfCommentsMostLiked} from '../Services/commentServices.js'
import {getMoreSongs} from '../Services/searchServices.js'


export async function insertSongIntoDatabase(req, res)
{
    try
    {
        if(Array.isArray(req.body.names))
        {
             const songs = req.files.map((filePath,i) =>
                ({
                    name: req.body.names[i],
                    genre: req.body.genre[i],
                    location: path.join('songs',req.userId.toString(),filePath.filename.toString()),
                    albumid: req.params.albumId,
                    orderinalbum: i + 1,
                    lyrics: req.body.lyrics?.[i] || null
                }))
                
            await songServices.DatabaseInsertArray(songs)
        }
        else
        {
            const song = {location: path.join('songs',req.userId.toString(),req.files[0].filename.toString()),
                    name: req.body.name,
                    genre: req.body.genre || null,
                    albumid: req.params.albumId,
                    lyrics: req.body.lyrics || null
                }
                
            await songServices.DatabaseInsertSingle(song)               
        }



        res.sendStatus(201)
    }   
    catch(err)
    {
        console.log(err)
        return res.sendStatus(500)
    }

}


export async function sendSongToClient(req, res) 
{
    try
    {
        if(Number(req.query.expDate) < Date.now())
            return res.sendStatus(403)

        const tmpQuery = `songId=${req.query.songId}&expDate=${req.query.expDate}`
        const success = verifySignature(tmpQuery, req.query.signature)

        if(success)
        {

            const songLocation = await songServices.getAudioPath(req.query.songId)
            
            if(songLocation.length === 0)
                return res.sendStatus(404)
            
            res.sendFile(path.join(staticDirPath.toString(),songLocation[0].location.toString()))
        }
        else
        {
            res.sendStatus(403)
        }
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export function makeTempURL(req, res)
{
    try
    {
        const expDate = Date.now() + 30*1000    
        const signature = hmac(`songId=${req.params.songId}&expDate=${expDate}`) 
        const query = `songId=${req.params.songId}&expDate=${expDate}&signature=${signature}`
        res.status(200).json(
            {
                songId: req.params.songId,
                expDate: expDate,
                signature: signature
            })
    
    }
    catch(err)
    {
        res.sendStatus(500)
    }
}


export async function getSongCard(req, res) 
{
    try
    {
        const [songCard] = await songServices.getCard(req.userId, req.params.songId)

        if(!songCard)
            return res.sendStatus(404)

        songCard.songLiked = null
        songCard.songFavorited = null
        
        if(req.typeOfUser === 'standard')
        {
            const [result] = await songServices.checkIfSongLikedOrFavorited(req.userId, req.params.songId)
            
            if(result.songLiked)
                songCard.songLiked = true
            else
                songCard.songLiked = false

            if(result.songFavorited)
                songCard.songFavorited = true
            else
                songCard.songFavorited = false
        }
        const timeStamp = Date.now()
        const comments = await  getIntialListOfCommentsMostLiked(req.userId, req.params.songId, timeStamp)

        songCard.comments = comments 
        songCard.timeStamp = timeStamp
        
        res.status(200).json({songCard: songCard, comments: comments})
    }   
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    } 

}


export async function insertSimilarSong(req, res) 
{
    if(req.params.sourceSongId === req.params.recommendSongId)
        return res.sendStatus(404)
    try
    {
        const songVote = await songServices.insertSimilarSong(req.userId, req.params.sourceSongId, req.params.recommendSongId)

        if(songVote.vote === 'like')
            res.status(200).json({likeInserted: true})
        else
            res.status(200).json({likeInserted: false})

    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
    
}


export async function voteForSimilarity(req, res)
{
    if(req.params.sourceSongId === req.params.recommendSongId)
        return res.sendStatus(400)
        
    if(req.params.voteType === 'like' || req.params.voteType === 'dislike')
    {
    
        try
        {
            const [vote] = await songServices.insertVoteForSimilarity(req.userId, req.params.sourceSongId, req.params.recommendSongId, req.params.voteType)
            
            if(!vote || !vote.newVote)
                return res.sendStatus(400)
            
            if(vote.newVote === 'like')
                return res.status(200).json({like:true, dislike:false})
            else if(vote.newVote === 'dislike')
                return res.status(200).json({like:false, dislike:true})
            else
                return res.status(200).json({like:false, dislike:false})
            
        }
        catch(err)
        {
            console.log(err)
            res.sendStatus(500)
        }
    }
    else
        res.sendStatus(400)

}

/*
Uslovi da opstane: 
1.Mora do nekog predefinisanog vremena da predje prag inace se automatski brise (ne zauvek nego samo iz liste)
2.Ako dislikes predju 50% trenutnih lajkova onda se brise (zauvek se brise, ne moze se doda iliti glasa nazad)
Prag se odlucuje i zavisi od broj pesama i broj lajkova (sad mozda od poslednjeg dodatog ili generalno nmp)

score = (C * m + R * v) / (m + v)
C- global average rating  (total likes)/(total votes)
m- random ass broj tipa 10
V - (likes + dislikes)
R - like ratio (likes/likes+dislikes)
*/


export async function getSimilarSongsList(req, res) 
{
    try
    {
        console.log("AAAAAAAAAAAA")
        const result = await songServices.betterFunction(req.userId, req.params.songId)   
        console.log("BBBBBBBBBB")
        console.log(result)
        res.status(200).json(result)
        console.log("CCCCCCC")
    }   
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    } 
}


export async function searchForSimilarSongs(req, res) 
{
    if(!req.query || !req.query.name)
        return res.sendStatus(400)

    try
    {
    const result = await songServices.searchSimilarSongs(req.userId, req.query.name)
        res.status(200).json(result)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}


export async function searchForMoreSimilarSongs(req, res) 
{
    if(!req.query || !req.query.name)
        return res.sendStatus(400)

    try
    {
        const resultingSongs = await getMoreSongs(req.userId, req.query.name, req.params.prevNameRank, req.params.prevPopularity, req.params.prevId )

        if(resultingSongs.length === 0)
            return res.sendStatus(404)

        const similarSongs = await songServices.getInfoAboutSimilarSongs(req.userId, resultingSongs)

        res.status(200).json(similarSongs)
    }
    catch(err)
    {
        console.log(err)
        res.sendStatus(500)
    }
}