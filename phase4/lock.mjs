// Run with --approve only after comparing new drawings to the model sheet.
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
const digest=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
const cast=JSON.parse(readFileSync('production.json')).courier
const assets=readdirSync('art').sort().map(name=>'art/'+name)
const review=JSON.stringify({cast,assets:Object.fromEntries(assets.map(f=>[f,digest(f)]))},null,2)
if(process.argv[1]?.endsWith('lock.mjs')&&process.argv.includes('--approve')){
  writeFileSync('approved.json',review)
}else if(readFileSync('approved.json','utf8')!==review){
  throw Error('Artwork or character record changed. Review against the model before approval.')
}
