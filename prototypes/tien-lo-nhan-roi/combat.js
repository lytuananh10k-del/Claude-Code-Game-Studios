'use strict';
// PROTOTYPE - NOT FOR PRODUCTION
// Image enemies and spirit beasts, and the attack effects drawn over the battle.
const beastKeys=['ogre','fire','water','wolf','bat','cloud','lt1','lt2','lt3'];
const spiritColors=['#ffbc55','#ff592a','#43dfff','#62ffbf','#ff285b','#ca72ff','#ff85ce','#3dffdf','#fff2ac'];
const attackStyle={guard:'ogre',saber:'fire',mage:'water',rogue:'wolf'};
const spiritColor=id=>spiritColors[beastKeys.indexOf(attackStyle[id]||id)];
const enemySize=e=>e.boss?tune.bossSize:tune.mobSize; // drawn width in battle px (hero is 124 tall)
const atlas=new Image(), beasts={};
// Icons become short blob: URLs, encoded off the main thread: a data URL per icon made every panel
// re-render build and compare megabytes of HTML.
function iconURL(canvas,keys){
  return new Promise(done=>canvas.toBlob(b=>{const u=URL.createObjectURL(b);keys.forEach(k=>ICON[k]=u);done();},'image/png'));
}
atlas.onload=()=>{
  const side=atlas.width/3;
  beastKeys.forEach((id,i)=>{
    const c=document.createElement('canvas');
    c.width=c.height=256;
    const g=c.getContext('2d');
    g.imageSmoothingQuality='high';
    g.drawImage(atlas,i%3*side,Math.floor(i/3)*side,side,side,0,0,256,256);
    beasts[id]=c;
    iconURL(c,i>=6?['mob_'+id,id]:['mob_'+id]).then(markDirty);
  });
};

const tau=Math.PI*2;
function glow(x,y,r,color){
  const a=ctx.createRadialGradient(x,y,0,x,y,r);
  a.addColorStop(0,color);a.addColorStop(1,color+'00');
  ctx.fillStyle=a;ctx.fillRect(x-r,y-r,2*r,2*r);
}
function line(points,color,w){
  ctx.beginPath();
  for(const [x,y] of points)ctx.lineTo(x,y);
  ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke();
}
function seal(x,y,r,a,col){
  ctx.save();ctx.translate(x,y);ctx.rotate(a);
  ctx.strokeStyle=col;ctx.lineWidth=1.2;
  for(const s of [1,.93,.64]){
    ctx.beginPath();ctx.arc(0,0,r*s,0,tau);ctx.stroke();
  }
  for(let i=0;i<8;i++){
    ctx.rotate(tau/8);
    line([[0,-r],[r*.35,-r*.35],[0,-r*.56],[-r*.35,-r*.35],[0,-r]],col,1);
    ctx.fillStyle='#fff6c1';ctx.fillRect(-2,-r*.8,4,4);
  }
  ctx.restore();
}
function drawSpirits(B,t,offset){
  const e=B.en,rich=state.opt.fx&&!calm.matches&&!state.opt.save;
  ctx.save();ctx.imageSmoothingEnabled=true;
  if(e&&beasts[e.kind]){
    const id=e.kind,col=spiritColor(id),flying=['bat','cloud','lt3'].includes(id);
    const age=B.phase==='fight'?e.atkT:1;
    const strike=rich&&age<.34?Math.sin(Math.PI*age/.34):0;
    const windup=rich?Math.max(0,1-(e.int-age)/.26):0;
    const x=lerp(e.px??e.x,e.x,ALPHA)*3+offset-34*strike+10*windup+e.flash*38;
    const feet=395-(flying?10+5*Math.sin(t*4):0);
    const w=enemySize(e);
    ctx.translate(e.boss&&e.x<=EX?Math.min(x,262):x,feet);
    if(rich){
      ctx.globalAlpha=.36+windup*.35;
      glow(0,-w*.48,w*.76,col);
      if(e.boss||windup)seal(0,-w*.5,w*.53,t*.65,col);
      ctx.globalAlpha=1;
    }
    ctx.rotate(-.14*strike+.06*windup);
    if(id.startsWith("lt"))ctx.scale(-1,1);
    const height=w*(.96+.024*Math.sin(t*4)-.08*windup);
    ctx.drawImage(beasts[id],-w/2,-height,w,height);
    if(e.flash>0&&state.opt.fx){
      ctx.globalCompositeOperation='lighter';ctx.globalAlpha=e.flash*3;
      ctx.drawImage(beasts[id],-w/2,-height,w,height);
    }
  }
  ctx.restore();
  const pet=state.beast;
  if(beasts[pet]&&state.cards[pet]?.lv){
    const x=48+(rich?44*Math.sin(Math.PI*Math.max(0,B.petFx)/.3):0),y=214+Math.sin(t*3)*5;
    ctx.save();ctx.imageSmoothingEnabled=true;
    if(rich)glow(x,y,40,spiritColor(pet));
    ctx.drawImage(beasts[pet],x-32,y-32,64,64);
    ctx.restore();
  }
}
function blade(x,y,angle,length,col){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  line([[-12,0],[length,0]],col,5);
  line([[1,0],[length,0]],'#fff',2);
  line([[4,-7],[0,0],[4,7]],'#ffda7d',3);
  ctx.restore();
}
function cast(f){
  const p=f.t/f.dur,rich=!state.opt.save&&!calm.matches;
  const col=f.enemy||f.pet?spiritColor(f.enemy||f.pet):f.col;
  const x=f.enemy?90:258,y=336;
  ctx.save();ctx.globalAlpha=Math.min(1,(1-p)*2.2);
  ctx.shadowColor=col;ctx.shadowBlur=rich?8:0;
  const q=Math.min(1,p*3);
  if(f.pet){
    const path=[];
    for(let i=0;i<=24;i++){
      const u=q*i/24;
      path.push([50+208*u,215+121*u*u-22*Math.sin(u*Math.PI)]);
    }
    line(path,col,5);line(path,'white',1.6);
    const [a,b]=path.at(-1);
    if(f.pet==='lt3')blade(a,b,.8,22,col);
    else if(f.pet==='lt2')seal(a,b,15,p*6,col);
    else for(let i=0;i<3;i++)glow(a+14*Math.cos(i*tau/3+p*8),b+12*Math.sin(i*tau/3+p*8),10,col);
  }else if(f.enemy){
    const id=attackStyle[f.enemy]||f.enemy;
    if(id.startsWith('lt')){
      seal(x,y,53,p*4,col);
      for(let i=-2;i<=2;i++){
        const a=i*.48+p;
        if(id==='lt3')blade(x+75*Math.cos(a),y+75*Math.sin(a),a+Math.PI,61,col);
        else glow(x+Math.cos(a)*(1-q)*153,y+Math.sin(a)*40,22,col);
      }
    }else 
    if(id==='cloud'){
      const pts=[[205,108],[153,195],[177,189],[110,268],[132,260],[90,345]];
      line(pts,col,8);line(pts,'white',2);
    }else if(id==='ogre'){
      for(let i=-2;i<=2;i++){
        const a=x+i*18;
        line([[a-8,391],[a-9,391-(75-12*Math.abs(i))*q],[a+8,391]],col,5);
      }
    }else if(id==='bat'||id==='wolf'){
      for(let i=-1;i<=1;i++)line([[156+i*15,296],[96+i*15,342],[54+i*15,378]],col,4);
      if(id==='bat')seal(x,y,46,p*3,col);
    }else{
      for(let i=0;i<12;i++){
        const u=Math.max(0,q-i*.035);
        glow(230-140*u,332+(id==='water'?18*Math.sin(u*9):-35*Math.sin(u*Math.PI)),23-i,col);
      }
    }
  }else if(f.wt&&castWeapon(f,p,q,x,y,col)){
    // weapons.js drew it
  }else if(f.big){
    seal(x,y,62+18*p,p*2,col);
    const count={water:5,earth:3,fire:7,wind:6}[f.element];
    for(let i=0;i<count;i++){
      const k=i-(count-1)/2;
      const a={earth:1.57,water:.83+k*.14,wind:k*.32,fire:1.4+k*.38}[f.element];
      const d=36+(1-Math.min(1,p*2.6))*116;
      blade(x-d*Math.cos(a)+k*12,y-d*Math.sin(a),a,52,col);
    }
  }else{
    ctx.save();ctx.translate(x-26,y-8);ctx.scale(.85,.85);ctx.scale(1,f.flip?-1:1);
    ctx.rotate(-.19+p*.56);
    ctx.beginPath();ctx.moveTo(-92,16);ctx.quadraticCurveTo(25,60,77,-60);
    ctx.quadraticCurveTo(38,82,-92,16);ctx.fillStyle=col;ctx.fill();
    ctx.strokeStyle='#edffff';ctx.lineWidth=1.5;ctx.stroke();
    blade(-55,19,-.12,82,col);ctx.restore();
  }
  if(rich&&p>.16){
    ctx.shadowBlur=0;ctx.globalCompositeOperation='lighter';
    glow(x,y,32*(1-p),col);
    for(let i=0;i<(f.big?22:10);i++){
      const a=i*2.4,r=(12+i%5*8)*p*(f.big?2:1);
      line([[x+r*Math.cos(a),y+r*Math.sin(a)],[x+(r+9)*Math.cos(a),y+(r+9)*Math.sin(a)]],i%2?col:'#fff4cc',1.6);
    }
  }
  ctx.restore();
}

function loadLoot(){
  const src=n=>(window.LOOT_DATA||{})[n]||'assets/'+n+'.png'; // the data copy keeps file:// pages exportable
  atlas.src=src('beasts');
  function sheet(src,keys,n,rows,soldier=false){
    const img=new Image();
    img.onload=()=>{
      const w=img.width/n,k=img.height/1254,ready=[]; // rows are given in the 1254 px source art
      keys.forEach((key,i)=>{
        const tile=document.createElement('canvas'),row=Math.floor(i/n);
        tile.width=tile.height=soldier?192:88;
        const g=tile.getContext('2d');
        g.imageSmoothingQuality='high';
        g.drawImage(img,i%n*w,rows[row]*k,w,(rows[row+1]-rows[row])*k,0,0,tile.width,tile.height);
        if(soldier)beasts[key]=tile;
        ready.push(iconURL(tile,[soldier?'mob_'+key:key]));
        if(key==='drop'){
          const d=DROP_GLOW.getContext('2d');
          d.clearRect(0,0,34,34);d.imageSmoothingEnabled=true;
          d.drawImage(tile,8,8,18,18);
        }
      });
      Promise.all(ready).then(()=>{
        if(keys.includes('gem')){
          ICON.book=ICON.tp; ICON.sword=ICON.kiem;
          $('#ldIc').src=ICON.drop;$('#gemIc').src=ICON.gem;
          for(const key of ['bag','card'])document.querySelectorAll('.tab img')[TABS.findIndex(t=>t[0]===key)].src=ICON[key];
        }
        markDirty();
      });
    };
    img.src=src;
  }
  sheet(src('guards'),MOBS.map(m=>m.kind),2,[0,597,1254],true);
  sheet(src('items'),'kiem quan bao uyen van gioi boi phap drop gem tokenB tokenR tp kq bag card'.split(' '),4,[0,315,627,935,1254]);
  sheet(src('treasure'),'tp1 tp2 tp3 tp4 kq1 kq2 kq3 kq4 pill flask gift tokens chestCP chestLT chestDD incense'.split(' '),4,[0,296,597,923,1254]);
}
