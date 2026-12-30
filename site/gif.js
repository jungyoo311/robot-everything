// 128-color global palette. Reset the LZW dictionary before codes exceed 8 bits.
const base = [
  [255,255,255], [32,35,44], [137,144,155], [226,229,234],
  [230,83,33], [53,102,221], [23,133,83], [133,85,180], [178,196,239],
  [229,238,255], [143,203,176], [183,191,203], [213,226,255], [221,232,255]
];
const table = [...base];
for (let i=1;i<=8;i++) {
  for (const rgb of base.slice(1)) table.push(rgb.map(v=>Math.round(255+(v-255)*i/9)));
}
while (table.length<128) table.push([255,255,255]);

function indexPixels(rgba, cache) {
  const pixels = new Uint8Array(rgba.length/4);
  for (let i=0;i<pixels.length;i++) {
    const r=rgba[i*4], g=rgba[i*4+1], b=rgba[i*4+2];
    const rgb = (r<<16) | (g<<8) | b;
    if (!cache.has(rgb)) {
      let nearest=0, best=Infinity;
      for (let j=0;j<table.length;j++) {
        const color=table[j];
        const d=(color[0]-r)**2+(color[1]-g)**2+(color[2]-b)**2;
        if (d<best) {nearest=j;best=d;}
        if (!d) break;
      }
      cache.set(rgb,nearest);
    }
    pixels[i]=cache.get(rgb);
  }
  return pixels;
}

function compress(pixels) {
  const codes = [128], dict = new Map();
  let prefix = pixels[0];
  for (let i=1;i<pixels.length;i++) {
    const next = pixels[i];
    const key = prefix*128+next;
    if (dict.has(key)) {
      prefix = dict.get(key);
      continue;
    }
    codes.push(prefix);
    if (dict.size===125) {
      codes.push(128);
      dict.clear();
    } else dict.set(key,130+dict.size);
    prefix = next;
  }
  codes.push(prefix,129);
  return codes;
}

async function makeGif(id,option) {
  const width=540, height=216, cache=new Map();
  const canvas=document.createElement('canvas');
  canvas.width=width;
  canvas.height=height;
  const c=canvas.getContext('2d',{willReadFrequently:true});
  c.scale(width/360,width/360);
  const size=[width%256,width>>8,height%256,height>>8];
  const parts=[
    new Uint8Array([71,73,70,56,57,97,...size,0xf6,0,0,...table.flat()]),
    new Uint8Array([33,255,11,...new TextEncoder().encode('NETSCAPE2.0'),3,1,0,0,0])
  ];
  for (let frame=0;frame<60;frame++) {
    drawTopic(c,id,frame/10,option);
    const pixels=indexPixels(c.getImageData(0,0,width,height).data,cache);
    const codes=compress(pixels);
    const data=[33,249,4,0,10,0,0,0,44,0,0,0,0,...size,0,7];
    for (let i=0;i<codes.length;i+=255) {
      const chunk=codes.slice(i,i+255);
      data.push(chunk.length,...chunk);
    }
    data.push(0);
    parts.push(new Uint8Array(data));
    if (frame%5===0) await new Promise(resolve=>setTimeout(resolve,0));
  }
  parts.push(new Uint8Array([59]));
  return new Blob(parts,{type:'image/gif'});
}
