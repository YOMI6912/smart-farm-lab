import {useEffect, useRef} from 'react';

const WIDTH = 320, HEIGHT = 208;
const wrap = (n:number, max:number) => ((n % max) + max) % max;
const clamp = (n:number) => Math.max(0, Math.min(1, n));

// A dedicated banner renderer. It shares no scene or component with the sidebar.
function paintGarden(ctx:CanvasRenderingContext2D, seconds:number, dark:boolean, complete=false) {
  ctx.imageSmoothingEnabled=false;
  const box=(x:number,y:number,w:number,h:number,color:string)=>{
    ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  };
  const line=(x:number,y:number,x2:number,y2:number,color:string,size=1)=>{
    const steps=Math.ceil(Math.max(Math.abs(x2-x),Math.abs(y2-y)));
    for(let i=0;i<=steps;i++){const p=steps?i/steps:0;box(x+(x2-x)*p,y+(y2-y)*p,size,size,color);}
  };
  const shape=(points:number[][],color:string)=>{
    // Scanline rasterization keeps diagonal silhouettes on the logical pixel grid.
    for(let y=Math.ceil(Math.min(...points.map(p=>p[1])));y<=Math.max(...points.map(p=>p[1]));y++){
      const hits:number[]=[];
      points.forEach((p,i)=>{const q=points[(i+1)%points.length];if((p[1]<=y&&q[1]>y)||(q[1]<=y&&p[1]>y))hits.push(p[0]+(y-p[1])*(q[0]-p[0])/(q[1]-p[1]));});
      hits.sort((a,b)=>a-b);for(let i=0;i+1<hits.length;i+=2)box(Math.ceil(hits[i]),y,Math.floor(hits[i+1])-Math.ceil(hits[i])+1,1,color);
    }
  };
  const grow=(delay:number,duration=14)=>complete?1:clamp((seconds-delay)/duration);
  box(0,0,WIDTH,HEIGHT,dark?'#405e71':'#bedcda');
  box(0,64,WIDTH,51,dark?'#5d817d':'#d5e4cd');
  // A quiet horizon behind an initially bare, textured planting plot.
  for(let i=0;i<17;i++)box(i*22-8,99+Math.sin(i*1.6)*5,25,22,dark?'#647d67':'#a6c29a');
  box(0,118,WIDTH,90,dark?'#867662':'#bfaa88');
  box(0,123,WIDTH,3,dark?'#9e8a6d':'#d6c39c');
  for(let i=0;i<130;i++)box(wrap(i*67,WIDTH),127+wrap(i*31,80),i%3+1,1,i%2?'#a28a6d':'#d0b892');
  // Golden sun, moving rain clouds and pixel-stepped shafts of light.
  box(242,14,24,24,'#f7d995');box(247,10,14,32,'#ffe9ab');
  for(let i=0;i<5;i++){
    const x=wrap(i*89-seconds*5,430)-80,y=15+(i%3)*13;
    box(x,y+8,72,12,dark?'#8eaaad':'#e8ebdc');box(x+12,y+1,44,18,dark?'#9eb8b5':'#f1f0dd');
    box(x+25,y-4,19,9,dark?'#9eb8b5':'#f1f0dd');box(x+4,y+19,62,3,dark?'#728f9b':'#b6cfd0');
  }
  ctx.globalAlpha=.15+.025*Math.sin(seconds*.9);
  shape([[246,27],[256,27],[191,151],[151,151]],'#ffe5a0');
  shape([[270,30],[276,30],[253,142],[229,142]],'#fff0b5');ctx.globalAlpha=1;
  // Garden trees grow from the soil with crowns bent downwind.
  const tree=(x:number,base:number,delay:number,scale:number)=>{
    const g=grow(delay,19);if(!g)return;
    const h=68*g*scale,bend=(5+Math.sin(seconds*3.8+x)*4)*g;
    line(x,base,x+bend,base-h,'#786445',Math.max(1,4*g));
    for(let b=0;b<5;b++){
      const width=(34-b*4)*g*scale, y=base-h+(b*8-10)*g*scale;
      const shift=bend+(4-b)*g*(2+Math.sin(seconds*3.8+b*.45+x));
      box(x-width/2+shift,y,width,12*g*scale,b%2?'#6e9969':'#4d805e');
      box(x-width/2+shift+2,y,width*.65,3*g*scale,'#9cba79');
    }
  };
  tree(31,155,5,1.18);tree(287,143,7,1);tree(7,169,10,.65);
  // Stationary timber greenhouse, pitched glass roof, warm earth visible inside.
  box(90,151,154,7,'#6c6550');box(94,147,146,7,'#a99c7a');
  box(99,88,135,59,'#665c48');box(103,91,127,54,dark?'#719890':'#aed1bc');
  shape([[92,89],[165,41],[243,89]],'#705e47');
  shape([[100,86],[165,47],[234,86]],dark?'#87b4af':'#c2dcd0');
  shape([[111,82],[163,51],[183,82]],dark?'#adc1a0':'#e8e9c2');
  box(106,127,121,18,'#b3a67e');box(107,139,118,5,'#827452');
  // The greenhouse also starts empty; indoor seedlings arrive with the garden.
  for(let i=0;i<6;i++){
    const x=109+i*20,g=grow(4+i*.7,13);if(!g)continue;
    box(x,136,12,7,'#b08060');line(x+6,135,x+6+g*2,135-g*15,'#537951',2);
    box(x+1,131-g*8,6*g,3*g,'#80a56c');box(x+8,129-g*10,6*g,3*g,'#719b62');
  }
  // Dark timber outlines and lighter glass bars are never antialiased.
  line(92,89,165,41,'#846d4e',3);line(165,41,243,89,'#8f7654',3);
  line(117,86,165,46,'#b4a77b',2);line(141,86,165,46,'#b4a77b');
  line(165,46,190,86,'#b4a77b');line(165,46,216,86,'#b4a77b',2);
  line(115,76,222,76,'#c7c29a',2);box(93,87,151,4,'#a1885e');
  [100,126,158,199,230].forEach(x=>box(x,91,3,56,'#9b845e'));
  box(101,118,132,2,'#c8bd91');
  box(153,99,31,48,'#8b7754');box(157,103,23,40,dark?'#91b9a5':'#d4dfba');
  box(157,124,23,2,'#aa9a70');box(175,129,2,3,'#78684a');
  ctx.globalAlpha=.6;line(108,97,120,109,'#f1f1d1',2);line(205,97,220,111,'#eef1d9',2);ctx.globalAlpha=1;
  // Plants gradually fill the plot. Every stem has its own staggered sprout time.
  for(let i=0;i<105;i++){
    const x=wrap(i*73,WIDTH),base=151+wrap(i*29,57);
    if(x>142&&x<201&&base>158)continue;
    const g=grow(2+wrap(i*1.31,10),11+wrap(i,7));if(!g)continue;
    const height=(8+wrap(i*7,18))*g,bend=(3+Math.sin(seconds*4+i*.8)*3)*g;
    const tip=x+bend,y=base-height;
    line(x,base,tip,y,i%3?'#628b55':'#7d9e60',i%5?1:2);
    box(tip-5*g,y+height*.4,5*g,3*g,'#73995d');box(tip+1,y+height*.2,6*g,3*g,'#90ad6a');
    if(i%6===0&&g>.65){const f=clamp((g-.65)/.35),color=i%2?'#e8ada3':'#f2d28d';
      box(tip-3*f,y-2*f,7*f,3*f,color);box(tip-1*f,y-4*f,3*f,7*f,color);box(tip,y-1,2,2,'#fff0bc');}
  }
  // Vines climb the posts and spread over the roof after the first seedlings.
  for(let side=0;side<2;side++){
    const g=grow(9+side*2,15),x=side?234:96;
    for(let i=0;i<Math.floor(g*25);i++){
      const y=148-i*3,dx=Math.sin(i*1.1)*3+Math.sin(seconds*4+i*.3)*1.5;
      box(x+dx,y,2,4,'#5a8153');if(i%2===0)box(x+dx+(i%4?-5:2),y,5,3,'#88a66a');
    }
    for(let i=0;i<Math.floor(clamp((g-.6)/.4)*13);i++){
      const px=side?234-i*4:97+i*4,py=87-i*2.5;
      box(px,py,5,2,'#638951');box(px+2,py-3,4,3,'#96b774');
    }
  }
  // Stone stepping path is kept visible between the beds.
  for(let i=0;i<4;i++){const y=160+i*13;box(155-i*3,y,29+i*6,6,'#ddd0a9');box(155-i*3,y+5,29+i*6,2,'#9d9476');}
  // Heavy diagonal rain; two layers give depth with a fixed camera.
  ctx.globalAlpha=.6;
  for(let i=0;i<120;i++){
    const y=wrap(i*37+seconds*(i%3?142:176),HEIGHT+16)-12;
    const x=wrap(i*83+seconds*47+y*.52,WIDTH+24)-16;
    line(x,y,x+5,y+10,i%3?'#c4e1df':'#eff0d1');
  }
  ctx.globalAlpha=1;
  for(let i=0;i<19;i++){
    const p=wrap(seconds*2.6+i*.27,1),x=100+wrap(i*29,132),y=x<165?89-(x-92)*48/73:41+(x-165)*48/78;
    if(p<.7){const rise=Math.sin(p*Math.PI)*5;box(x-p*8,y-rise,2,1,'#f2f0d0');box(x+p*7,y-rise-1,2,1,'#cce7de');}
  }
  // Windblown leaves appear as the garden establishes itself.
  for(let i=0;i<Math.floor(grow(6,14)*11);i++){
    const x=wrap(i*43+seconds*(64+i*2),WIDTH+12)-6,y=45+wrap(i*23+seconds*11,144)+Math.sin(seconds*5+i)*5;
    box(x,y,5,2,i%2?'#b2b36c':'#92aa6b');box(x+2,y-1,2,1,'#dfcd8d');
  }
  if(dark){ctx.globalAlpha=.12;box(0,0,WIDTH,HEIGHT,'#152d38');ctx.globalAlpha=1;}
}

export function BannerPixelGarden({dark}:{dark:boolean}) {
  const canvas=useRef<HTMLCanvasElement>(null),elapsed=useRef(0);
  useEffect(()=>{
    const node=canvas.current,ctx=node?.getContext('2d');if(!node||!ctx)return;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    let visible=false,frame=0,previous:number|null=null,lastPaint=-Infinity;
    const paint=()=>{
      paintGarden(ctx,elapsed.current/1000,dark,reduce.matches);
      const phase=reduce.matches||elapsed.current>=26000?'garden':elapsed.current<2000?'bare-soil':'growing';
      if(node.dataset.phase!==phase)node.dataset.phase=phase;
    };
    const tick=(now:number)=>{
      frame=0;if(!visible||document.hidden||reduce.matches)return;
      if(previous!==null)elapsed.current+=Math.min(now-previous,100);
      previous=now;if(now-lastPaint>=1000/24){paint();lastPaint=now;}
      frame=requestAnimationFrame(tick);
    };
    const sync=()=>{
      cancelAnimationFrame(frame);frame=0;previous=null;
      node.dataset.animationState=reduce.matches?'static':visible&&!document.hidden?'running':'paused';
      paint();if(visible&&!document.hidden&&!reduce.matches)frame=requestAnimationFrame(tick);
    };
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    observer.observe(node);document.addEventListener('visibilitychange',sync);reduce.addEventListener('change',sync);sync();
    return()=>{cancelAnimationFrame(frame);observer.disconnect();document.removeEventListener('visibilitychange',sync);reduce.removeEventListener('change',sync);};
  },[dark]);
  return <canvas ref={canvas} className="banner-pixel-garden" width={WIDTH} height={HEIGHT} role="img" aria-label="สวนพิกเซลยุค 90 โรงเรือนไม้และกระจกบนดินว่าง ต้นไม้ ดอกไม้ และเถาวัลย์ค่อย ๆ เติบโตท่ามกลางแดดทอง ฝนเฉียง และลมแรง"/>;
}
