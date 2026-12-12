// Drawn at 2:1. Rows are in edit order. The first nine cells include
// a transparent prop sheet. Lettering remains in the last row, left cell.
const sharp = require('sharp');
const names = ['barren','empty','drum','summons','torrent','gate','pledge','pass','cels','gilt','nightfall','flight'];
async function pack(filename, quality, width=960) {
  const height=width/2;
  const layers=await Promise.all(names.map(async(name,i)=>{
    const source=sharp('art/prologue/'+name+'.webp');
    const m=await source.metadata();
    if(m.width!==2*m.height || (['cels','gilt'].includes(name) && !m.hasAlpha))
      throw Error('Check registration or transparent matte for '+name);
    const input=await source.resize(width,height,{kernel:'lanczos3'}).png().toBuffer();
    return {input,left:i%3*width,top:Math.floor(i/3)*height};
  }));
  const plate=sharp({create:{width:3*width,height:4*height,channels:4,background:'#00000000'}}).composite(layers);
  const result=await plate.webp({quality,effort:6,alphaQuality:88,smartSubsample:true}).toFile(filename);
  console.log(filename,result.width,result.height,result.size);
}
pack(process.argv[2] || 'assets/overture.webp',Number(process.argv[3]||60),Number(process.argv[4]||960)).catch(e=>{console.error(e);process.exitCode=1});
