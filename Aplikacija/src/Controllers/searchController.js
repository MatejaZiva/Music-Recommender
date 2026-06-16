import * as searchServices from '../Services/searchServices.js'




//?query=nestonesto
export default async function search(req, res)
{
    console.log(req.query.q)
    try
    {
        const result = await searchServices.searchQuery(req.query.name)

        console.log(result)
        res.json(result)

    }
    catch(err)
    {
        res.sendStatus(500)
    }
}