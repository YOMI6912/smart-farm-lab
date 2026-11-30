import {type ReactNode} from 'react';
import {Warehouse, Cpu, Leaf} from 'lucide-react';
import {BannerPixelGarden} from './banner-pixel-garden';

export function FarmBanner({houses,devices,children,dark}:{houses:number;devices:number;children:ReactNode;dark:boolean}) {
  return <section className="farm-banner" aria-labelledby="farm-banner-title">
    <div className="farm-banner-copy"><span className="eyebrow">BoonYoou Smart Farm</span><h1 id="farm-banner-title">ฟาร์มของคุณ<wbr/><span>ก็คือฟาร์มของคุณ</span></h1><p>มองเห็นทุกการเปลี่ยนแปลง<br className="banner-copy-break"/> ดูแลการเติบโตได้จากที่เดียว</p><div className="button-row">{children}</div></div>
    <div className="farm-banner-art"><BannerPixelGarden dark={dark}/><span className="illustration-caption"><Leaf size={14}/>เติบโตไปด้วยกัน ทุกวัน</span></div>
    <div className="farm-banner-tags"><span><Warehouse size={16}/><b>{houses}</b> โรงเรือน</span><span><Cpu size={16}/><b>{devices}</b> อุปกรณ์</span><span><Leaf size={16}/>พื้นที่เล็ก ๆ ของการเติบโต</span></div>
  </section>;
}
