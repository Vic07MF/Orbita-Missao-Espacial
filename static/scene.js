// Pixel-art telemetry, drawn on a small canvas to retain the instrument-display look.
const view=document.querySelector('#scene'), ctx=view.getContext('2d');
let telemetry={n:1,solved:false,data:{points:[]}};
const stars=Array.from({length:110},(_,i)=>[(i*193+11)%420,(i*i*13+7*i+5)%218,i%4]);
function paint(ms){
  const {n,solved,data}=telemetry, t=ms/1300;
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
  const disk=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill()};
  rect(0,0,420,220,'#101729');
  for(const [x,y,s] of stars)rect(x,y,s===0?2:1,1,s===0?'#a6b8ce':'#57657b');
  // The illuminated limb of a planet beneath the station.
  disk(70,445,290,'#587a91');disk(70,449,290,'#30475e');disk(65,459,290,'#26384f');
  ctx.save();ctx.translate(210,100+Math.round(2*Math.sin(t)));
  ctx.rotate(-0.085);
  const frame='#697c90', steel='#a1b1b9', light='#d2dbd6', shadow='#435467', dark='#253444', amber='#ffbb56';
  rect(-126,-3,252,7,frame);
  for(const side of [-1,1]){
    const x=side===1?61:-151;
    rect(x,-27,90,56,dark);rect(x+2,-25,86,52,'#b78850');
    for(let i=0;i<7;i++)for(let j=0;j<4;j++){
      rect(x+4+i*12,-23+j*12,10,10,(i+j)%3?'#864f37':'#ae6c43');
      rect(x+4+i*12,-23+j*12,10,2,'#d99459');
    }
    rect(side===1?38:-60,-9,22,18,frame);
  }
  rect(-42,-22,84,44,shadow);rect(-38,-25,76,45,steel);rect(-38,-25,76,6,light);
  for(let x=-35;x<39;x+=12){rect(x,-23,3,44,frame);rect(x+4,4,5,5,'#668e9c')}
  rect(-20,-40,40,79,dark);rect(-17,-39,34,73,steel);rect(-13,-45,26,8,light);
  rect(-21,-25,42,6,shadow);rect(-21,24,42,7,frame);
  const glow=solved?'#8bf0c7':amber;
  if(n===1){disk(0,0,18,dark);disk(0,0,14,frame);disk(0,0,11,'#824a35');disk(0,0,6+Math.sin(t),glow);
    for(let k=0;k<3;k++)rect(-10+k*8,17,4,3,k<data.points.length?glow:shadow);
  }else if(n===2){rect(-11,-23,22,45,dark);rect(-8,-17,16,35,'#3b9ebb');if(!solved)for(let k=0;k<5;k++){let p=(t+k/5)%1;disk(10+p*19,29+p*18,1+p*2,'#8dc6d5')}}
  else if(n===3){rect(-15,-17,30,34,dark);for(let k=0;k<4;k++)rect(-10,-12+k*6,15,2,k%2?glow:'#5cdcc8')}
  else {rect(-3,-60,6,109,frame);const y=solved?0:Math.round(Math.sin(t)*17);rect(10,y,20,9,light);rect(26,y+3,8,4,glow)}
  rect(24,-51,2,28,steel);rect(19,-52,12,3,light);rect(-9,36,18,6,shadow);
  ctx.restore();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(paint);
}
paint(0);
