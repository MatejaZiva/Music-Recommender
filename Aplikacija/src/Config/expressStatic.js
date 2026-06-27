import express from 'express'
import { staticDirPath  } from './pathsForUploading.js'
const _5Minutes = 5*60*1000
const options = {maxAge:_5Minutes,extensions:['png','jpg','jpeg','mp3','wav'], fallthrough: false, immutable:false}

export default express.static(staticDirPath, options)
