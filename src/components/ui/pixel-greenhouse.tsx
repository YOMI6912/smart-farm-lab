import {useEffect, useRef} from 'react';

const W = 224, H = 168;
const mod = (n: number, m: number) => ((n % m) + m) % m;

// Draw at native SNES-like resolution, with integer coordinates and no smoothing.
function paint(ctx: CanvasRenderingContext2D, t: number, dark: boolean) {
  ctx.imageSmoothingEnabled = false;
  const rect = (x:number,y:number,w:number,h:number,c:string) => {
    ctx.fillStyle=c; ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  };
  const line = (x:number,y:number,x2:number,y2:number,c:string, thickness=1) => {
    const steps=Math.max(Math.abs(x2-x),Math.abs(y2-y));
    for(let j=0;j<=steps;j++) rect(x+(x2-x)*j/steps,y+(y2-y)*j/steps,thickness,thickness,c);
  };
  const poly=(points:number[][],c:string) => {
    // Scanline fill keeps all diagonal edges on the pixel grid.
    for(let y=Math.ceil(Math.min(...points.map(p=>p[1])));y<=Math.max(...points.map(p=>p[1]));y++) {
      const hits:number[]=[];
      points.forEach((p,i)=>{const q=points[(i+1)%points.length];if((p[1]<=y&&q[1]>y)||(q[1]<=y&&p[1]>y)) hits.push(p[0]+(y-p[1])/(q[1]-p[1])*(q[0]-p[0]));});
      hits.sort((a,b)=>a-b);for(let i=0;i<hits.length;i+=2)rect(hits[i],y,hits[i+1]-hits[i]+1,1,c);
    }
  };
  rect(0,0,W,H,dark?'#3a6777':'#8fc4bf');
  rect(0,40,W,28,dark?'#558a8a':'#a8d5bf');
  rect(0,68,W,35,'#6b9b78');
  // Low stepped hills and distant woods.
  for(let i=0;i<19;i++) {
    const x=i*14-12, y=76+Math.sin(i*2.3)*8;
    rect(x,y,18,34,'#518968');rect(x+4,y-6,11,8,'#619975');
    rect(x+8,y+7,3,25,'#467a5e');
  }
  rect(0,108,W,60,'#38664e');rect(0,119,W,49,'#437750');
  // Sun, moving stepped clouds, and sun shafts through the rain.
  rect(170,12,23,19,'#ffe39a');rect(175,8,13,27,'#ffe8aa');
  for(let i=0;i<4;i++) {
    const x=mod(i*79-t*3.5,320)-62, y=9+(i%2)*18;
    rect(x,y+6,60,10,dark?'#789b9e':'#dce4c5');
    rect(x+10,y,31,18,dark?'#89aaab':'#edf0d5');
    rect(x+23,y-4,15,8,dark?'#89aaab':'#edf0d5');
    rect(x+6,y+15,49,3,dark?'#678c96':'#bbd5c2');
  }
  ctx.globalAlpha=.14+.04*Math.sin(t*Math.PI/4);
  poly([[180,13],[191,13],[113,133],[77,133]],'#fff1b4');
  poly([[198,13],[203,13],[166,126],[146,126]],'#fff0b0');
  ctx.globalAlpha=1;
  // Wind moves each band of foliage more strongly toward its crown.
  const tree=(x:number,y:number,scale:number) => {
    rect(x,y,4*scale,42*scale,'#554e3c');
    for(let b=0;b<5;b++) {
      const sway=Math.round((Math.sin(t*Math.PI/2+b*.25)+1.4)*(5-b)*.7);
      rect(x-(13-b)*scale+sway,y+(b*6-15)*scale,(27-b*2)*scale,11*scale,b%2?'#477e50':'#315f48');
      rect(x-(11-b)*scale+sway,y+(b*6-15)*scale,(15-b)*scale,3*scale,'#60945c');
    }
  };
  tree(22,58,1.3); tree(204,70,1); tree(-4,92,.9);
  // Stone path, foundation and rich dark outline of the greenhouse.
  poly([[105,127],[124,127],[157,168],[81,168]],'#a3a18b');
  for(let i=0;i<5;i++){rect(103-i*3,134+i*8,24+i*5,2,'#c7bca0');rect(113+i*2,134+i*8,2,7,'#7b8b78');}
  rect(57,123,111,6,'#294a40');rect(59,120,107,5,'#9c9b78');
  poly([[56,83],[111,48],[169,83]],'#254f4b');
  poly([[62,81],[111,53],[163,81]],'#a6cbbb');
  poly([[72,78],[111,56],[128,78]],'#d3dfb0');
  rect(61,83,103,37,'#2e5b51');
  rect(65,86,95,31,'#779d73');
  rect(69,90,87,25,'#c2b97d');
  // Warm interior light, shelves, hanging lamp, and potted seedlings.
  rect(81,90,55,23,'#d4bd7b');rect(93,92,31,19,'#ead38d');
  rect(110,77,2,14,'#56715b');rect(105,90,12,3,'#f9dda0');
  rect(108,87,6,3,'#fff0bb');
  for(let i=0;i<6;i++) {
    const x=70+i*14;rect(x,108,9,7,'#956b4c');rect(x-1,107,11,2,'#bb8a5d');
    rect(x+4,99,2,9,'#4a754e');rect(x,99,5,3,'#608347');rect(x+5,96,5,4,'#749354');
  }
  rect(66,115,93,3,'#6b7152');
  // Glass highlights and mullions, all crisp one/two-pixel strokes.
  line(56,83,111,48,'#d2dfc0',2);line(111,48,169,83,'#e5e9c7',2);
  line(77,82,111,50,'#719d91',2);line(111,50,146,82,'#769f91',2);
  line(91,82,111,50,'#b4c9a6');line(111,50,132,82,'#b4c9a6');
  line(73,72,150,72,'#d9dfba');rect(58,81,110,3,'#d5dfbc');
  [62,85,111,138,162].forEach(x=>rect(x,84,2,36,'#d8dcaf'));
  rect(62,101,102,2,'#a8c2a0');rect(102,89,19,31,'#537d66');
  rect(105,92,13,25,'#d7c48a');rect(105,104,13,2,'#a9ba8d');rect(115,108,2,2,'#786e47');
  ctx.globalAlpha=.42;line(68,88,76,96,'#f1f4da',2);line(144,86,153,96,'#edf4d2',2);ctx.globalAlpha=1;
  // Flowers and tall wind-bent grass in front.
  for(let i=0;i<62;i++) {
    const x=mod(i*37,228)-2,y=132+mod(i*19,37);
    if(x>86&&x<148&&y>141)continue;
    const bend=3+Math.sin(t*Math.PI/2+i*.6)*3;
    line(x,y,x+bend,y-6-mod(i,7),i%3?'#609654':'#8aaf60');
    line(x,y,x-2+bend,y-4,'#315d44');
    if(i%7===0){rect(x+bend,y-9,3,3,i%2?'#e3bb8e':'#e4d792');rect(x+bend+1,y-8,1,1,'#fff2bf');}
  }
  // Falling rain wraps offscreen at the same speed, with pixel stair steps.
  ctx.globalAlpha=.63;
  for(let i=0;i<84;i++) {
    const y=mod(i*29+t*(i%3?106:127),H+20)-12;
    const x=mod(i*61+y*.48+t*19,W+22)-15;
    line(x,y,x+4,y+9,i%3?'#c0e4db':'#edf3dc');
  }
  ctx.globalAlpha=1;
  // Repeating droplets hit both roof slopes and kick up little splash arcs.
  for(let i=0;i<13;i++) {
    const p=mod(t*2+i*.31,1), x=65+mod(i*23,95), roofY=x<112?83-(x-56)*35/55:48+(x-111)*35/58;
    if(p<.65) {const d=p*7;rect(x-d,roofY-2-Math.sin(p*Math.PI)*4,2,1,'#dcecdf');rect(x+d,roofY-2-Math.sin(p*Math.PI)*5,2,1,'#f0f1d3');}
  }
  // Fast leaves tumbling through the gusts in front of the glass.
  for(let i=0;i<7;i++) {
    const x=mod(i*41+t*(38+i*2),W+16)-8,y=38+mod(i*29+t*7,102)+Math.sin(t*Math.PI+i)*5;
    rect(x,y,4,2,i%2?'#c6ba67':'#98ac59');rect(x+2,y-1,2,1,'#e0cf82');
  }
  // A subtle two-pixel game-frame edge.
  rect(0,H-2,W,2,'#254e40');
}

export function PixelGreenhouse({dark}:{dark:boolean}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const node=canvas.current, ctx=node?.getContext('2d');
    if(!node||!ctx)return;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    let visible=false, frame=0, last=0, elapsed=0, previous=0;
    const draw=(stamp:number)=>{
      if(!visible||document.hidden||reduce.matches){frame=0;return;}
      if(!previous)previous=stamp;
      elapsed+=Math.min(stamp-previous,100);previous=stamp;
      if(stamp-last>=1000/24){paint(ctx,elapsed/1000,dark);last=stamp;}
      frame=requestAnimationFrame(draw);
    };
    const sync=()=>{
      cancelAnimationFrame(frame);frame=0;previous=0;
      if(reduce.matches)paint(ctx,0,dark);
      else if(visible&&!document.hidden)frame=requestAnimationFrame(draw);
    };
    paint(ctx,0,dark);
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    observer.observe(node);
    document.addEventListener('visibilitychange',sync);reduce.addEventListener('change',sync);
    return()=>{cancelAnimationFrame(frame);observer.disconnect();document.removeEventListener('visibilitychange',sync);reduce.removeEventListener('change',sync);};
  },[dark]);
  return <div className="pixel-greenhouse"><canvas ref={canvas} width={W} height={H} role="img" aria-label="เรือนกระจกพิกเซล แสงอุ่นกลางสวน มีฝนเฉียง แสงแดด เมฆเคลื่อน ต้นไม้และหญ้าไหว ใบไม้ปลิว และน้ำกระเด็นบนหลังคา"/></div>;
}
