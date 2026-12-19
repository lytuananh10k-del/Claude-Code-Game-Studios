// PROTOTYPE - NOT FOR PRODUCTION
// Two cached pixel landscapes share the same moving foreground.
const landscapes = new Map();
const calm = matchMedia('(prefers-reduced-motion: reduce)');
function landscape(title) {
  if (landscapes.has(title)) return landscapes.get(title);
  const c=document.createElement('canvas');
  c.width=180; c.height=title?320:213;
  const g=c.getContext('2d'), floor=title?224:170;
  // the battle canvas is drawn at 2x and lifted (427 - BATTLE_H) px, and the HUD covers the stage's top 40 px:
  // skyTop is the first canvas row a player sees, so the moon and branches sit below it
  const skyTop=title?0:Math.max(0,(427-(window.BATTLE_H||427)+40)/2);
  let seed=411;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  function box(x,y,w,h,color){
    g.fillStyle=color; g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  }
  const sky=g.createLinearGradient(0,0,0,floor);
  ['#091632','#27448a','#9566a0','#ffac92','#ffe5b9'].forEach((s,i)=>sky.addColorStop(i/4,s));
  box(0,0,180,c.height,sky);
  for(let i=0;i<125;i++) box(rand()*180,rand()*95,1,1,'#ffefd99c');
  const mx=title?90:119,my=title?139:Math.round(skyTop+32),r=title?37:21;
  const halo=g.createRadialGradient(mx,my,r-1,mx,my,r*2.4);
  halo.addColorStop(0,'#ffdf9fab');halo.addColorStop(1,'#ffcba200');
  box(0,0,180,floor,halo);
  for(let y=-r;y<=r;y++){
    const w=Math.sqrt(r*r-y*y);
    box(mx-w,my+y,2*w,1,y>r*.55?'#ffdfae':'#fff5d2');
  }
  for(let i=0;i<68;i++){
    const x=rand()*200-20,y=my+rand()*48-4;
    box(x,y,rand()*34,1,'#ffdfcf55');box(x+6,y-1,rand()*12,1,'#ffddc544');
  }
  function temple(x,y){
    box(x,y-37,1,30,'#211c41');
    for(let k=0;k<3;k++){
      const b=y-k*10,w=12-k*2;
      box(x-w+5,b-8,2*w-9,9,'#342444');
      for(let j=6-w;j<w-4;j+=3) box(x+j,b-5,1,4,'#ffc779');
      for(let j=-w;j<=w;j++){
        const h=Math.round(5*(1-Math.abs(j)/w)**2)+(Math.abs(j)>=w-1?2:0);
        box(x+j,b-8-h,1,h+3,'#171c3c');box(x+j,b-9-h,1,1,'#fcac84');
      }
    }
  }
  for(let layer=0;layer<3;layer++){
    const color=['#866694','#504e81','#252e57'][layer];
    let noise=0;
    for(let x=0;x<180;x++){
      noise=noise*.86+rand()*4-2;
      let y=floor-16-layer*-5+noise;
      for(let j=0;j<6;j++){
        const dx=(x-(j*39-15+layer*13))/ (9+layer*3);
        y-=(25+23*Math.cos(j*7+layer*4)**2+24*Math.abs(x-90)/90)*Math.exp(-dx*dx);
      }
      if(layer===2)y=Math.min(y,floor-74+Math.max(0,Math.abs(x-32)-10)*2+rand()*3);
      box(x,y,1,floor-y+1,color);
      box(x,y,1,rand()*26,'#ffb6ba24');
      if(layer===2&&rand()<.27){
        for(let k=0;k<9;k++)box(x-Math.floor(k/4),y-7+k,1+2*Math.floor(k/4),1,color);
      }
    }
    if(layer===2) temple(32,floor-72);
    const mist=g.createLinearGradient(0,floor-55,0,floor);
    mist.addColorStop(0,'#ecbfff00');mist.addColorStop(1,layer===2?'#779dc5':'#ffcfc5');
    box(0,floor-55,180,55,mist);
    for(let i=0;i<80;i++)box(rand()*190-15,floor-rand()*33,rand()*38,1,'#ffe3eb3a');
  }
  // Lacquered rails and slate paving
  box(0,floor,180,100,'#243457');
  for(let x=4;x<180;x+=22){
    box(x,floor-13,4,13,'#20213c');box(x,floor-14,4,2,'#ffbd83');
  }
  for(const y of [floor-10,floor-5]){
    box(0,y,180,3,'#27213b');box(0,y,180,1,'#ce8269');
  }
  for(const y of [floor,floor+5,floor+13,floor+24,floor+39]){
    box(0,y,180,1,'#111934');box(0,y+1,180,1,'#70739a');
    for(let x=-20;x<190;x+=38)box(x+y%37,y,1,5,'#131d39');
  }
  for(let i=0;i<190;i++)box(rand()*180,floor+rand()*39,rand()*6,1,'#9db2e125');
  // Blossoming branches
  for(let side=0;side<2;side++){
    const reach=title||side?51:17; // in battle the left branch stops short of the pagoda (x 20-44)
    for(let i=0;i<51;i++){
      const x=side?179-i:i,y=(title?8:Math.round(skyTop+4))+side*4+Math.sin(i/13)*8-i*.2,on=i<reach;
      if(on)box(x,y,1,5-i*.08,'#201833');
      if(i%9<6)for(let j=0;j<12;j++){ // rand() is drawn even when hidden, so the right branch keeps its shape
        const bx=x+rand()*10-5,by=y+rand()*14-9,bw=1+rand()*3;
        if(on)box(bx,by,bw,2,['#62244e','#ad3864','#e96287','#ffb4b5'][j%4]);
      }
    }
  }
  landscapes.set(title,c);return c;
}
function drawVista(title,t,scroll){ // falling petals and the title panda; the landscape itself is on the #bg canvas (paintBg)
  ctx.save();ctx.imageSmoothingEnabled=false;
  if(state.opt.fx&&!state.opt.save&&!calm.matches){
    for(let i=0;i<38;i++){
      const x=mod(i*137-scroll*.22+14*Math.sin(t+i),370)-5;
      const y=mod(i*73+t*(12+i%8),title?460:390);
      ctx.fillStyle=i%3?'#ff9eae':'#fff4be';
      ctx.fillRect(Math.round(x),Math.round(y),i%3?4:2,2);
      if(i%3)ctx.fillRect(Math.round(x)+2,Math.round(y)-2,2,2);
    }
  }
  if(title&&heroReady){
    ctx.imageSmoothingEnabled=true;
    pandaFrame(ctx,state.skin,0,0,126,280,108,186,false);
  }
  ctx.restore();
}
