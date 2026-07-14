
const cache = new Map()


function cacheMiddleware(req, res, next)
{
    if (req.method !== 'GET')
         return next();

    const cacheKey = req.originalUrl;

    if (globalCache.has(cacheKey)) {
        const cached = globalCache.get(cacheKey);

        if (cached.data) 
            return res.json(cached.data);

        if (cached.promise) 
        {
            return cached.promise.then(podaci => res.json(podaci));
        }
    }

    globalCache.set(cacheKey, { data: null, promise: null });
    
    next();
}