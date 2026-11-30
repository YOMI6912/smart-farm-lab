import {useEffect, useId, useState} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {Activity, History, Thermometer, Droplets, Sun} from 'lucide-react';

type ChartDevice = {device_id:number; device_name:string};
type Point = {value:number; at:string};
const metrics = [
  {key:'temperature', name:'อุณหภูมิ', unit:'°C', icon:Thermometer, description:'ติดตามการเปลี่ยนแปลงอุณหภูมิภายในโรงเรือน'},
  {key:'humidity', name:'ความชื้นอากาศ', unit:'%', icon:Droplets, description:'ติดตามความชื้นสัมพัทธ์ในอากาศของโรงเรือน'},
  {key:'ldr_value', name:'ความเข้มแสง', unit:'ADC', icon:Sun, description:'ค่า ADC ดิบจากเซนเซอร์แสง ตามข้อมูลที่บันทึก'},
] as const;
const number = (value:number) => value.toLocaleString('th-TH', {maximumFractionDigits:1});
const stamp = (at:string) => new Date(at).toLocaleString('th-TH', {timeZone:'Asia/Bangkok', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit', hourCycle:'h23'});

export function FarmCharts({db, devices, updated, onHistory}:{db:SupabaseClient; devices:ChartDevice[]; updated:string; onHistory:()=>void}) {
  return <section className="farm-trends" aria-labelledby="farm-trends-title">
    <div className="trends-heading"><div><span className="eyebrow">FARM INSIGHTS</span><h2 id="farm-trends-title">ความเคลื่อนไหวของฟาร์ม</h2><p>ดูทั้ง 3 แนวโน้มพร้อมกัน เลือกเซนเซอร์และช่วงเวลาแยกได้ในแต่ละกราฟ</p></div><button className="text-button" onClick={onHistory}><History size={17}/>ดูประวัติทั้งหมด</button></div>
    <div className="farm-charts-grid">{metrics.map(metric=><MetricChart key={metric.key} db={db} devices={devices} updated={updated} metric={metric}/>)}</div>
  </section>;
}

function MetricChart({db, devices, updated, metric}:{db:SupabaseClient; devices:ChartDevice[]; updated:string; metric:typeof metrics[number]}) {
  const [range, setRange] = useState('all');
  const [selected, setSelected] = useState('');
  const [series, setSeries] = useState<Record<string, Point[]>>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadedRange,setLoadedRange] = useState(range);
  const ids = devices.map(d=>d.device_id).join(',');
  useEffect(()=>{
    const controller = new AbortController();
    setLoading(true);setError('');
    const end = new Date();
    const start = range==='all' ? null : new Date(end.getTime()-Number(range)*3600000).toISOString();
    // Query each sensor separately: a busy sensor cannot crowd out another sensor's history.
    // Only GETs, and only this metric's non-null values; simulator selection is independent.
    void Promise.all(ids.split(',').filter(Boolean).map(async id=>{
      let query = db.from('sensor_logs').select(`${metric.key},recorded_at`).eq('device_id',Number(id)).not(metric.key,'is',null).lte('recorded_at',end.toISOString()).order('recorded_at',{ascending:false}).order('log_id',{ascending:false}).limit(40);
      if(start)query=query.gte('recorded_at',start);
      const result=await query.abortSignal(controller.signal);
      if(result.error)throw new Error(result.error.message);
      const rows=(result.data??[]) as unknown as Record<string,unknown>[];
      const points=rows.filter(row=>typeof row[metric.key]==='number'&&Number.isFinite(row[metric.key])&&Number.isFinite(Date.parse(String(row.recorded_at)))).map(row=>({value:row[metric.key] as number,at:String(row.recorded_at)})).reverse();
      return [id,points] as const;
    })).then(entries=>{if(!controller.signal.aborted){setSeries(Object.fromEntries(entries));setLoadedRange(range);}}).catch(e=>{if(!controller.signal.aborted){setSeries({});setError(e instanceof Error?e.message:'อ่านข้อมูลไม่สำเร็จ');}}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return ()=>controller.abort();
  },[db,ids,metric.key,range,updated]);
  const available=loadedRange===range?devices.filter(d=>series[String(d.device_id)]?.length):[];
  const active=available.some(d=>String(d.device_id)===selected)?selected:String(available[0]?.device_id??'');
  const data=series[active]??[];
  const Icon=metric.icon;
  return <article className="card chart-card" data-metric={metric.key} aria-busy={loading}>
    <div className="metric-chart-title"><span className="trend-icon"><Icon size={21}/></span><h3>{metric.name}<span>{metric.unit}</span></h3></div>
    <p className="metric-description">{metric.description}</p>
    <div className="metric-chart-filters">
      <label>เซนเซอร์<select aria-label={`เซนเซอร์กราฟ${metric.name}`} value={active} onChange={e=>setSelected(e.target.value)} disabled={!available.length}><option value="" disabled>ไม่มีเซนเซอร์ที่มีข้อมูล</option>{available.map(d=><option key={d.device_id} value={d.device_id}>{d.device_name}</option>)}</select></label>
      <label>ช่วงเวลา<select aria-label={`ช่วงเวลากราฟ${metric.name}`} value={range} onChange={e=>setRange(e.target.value)}><option value="24">24 ชั่วโมง</option><option value="168">7 วัน</option><option value="720">30 วัน</option><option value="all">ทั้งหมด</option></select></label>
    </div>
    {error?<div className="chart-empty" role="status"><Activity size={28}/><b>อ่านข้อมูลกราฟไม่สำเร็จ</b><span>{error}</span></div>:!data.length?<div className="chart-empty" role="status"><Icon size={30}/><b>{loading?'กำลังอ่านข้อมูลจริง…':'ยังไม่มีข้อมูลในช่วงเวลานี้'}</b><span>{loading?'รอข้อมูลจากเซนเซอร์สักครู่':'ลองเลือกช่วงเวลาอื่น หรือเลือกโรงเรือนที่มีข้อมูล'}</span></div>:<TimeChart data={data} unit={metric.unit} name={metric.name}/>}
    <div className="metric-chart-footer"><span>{loading?'กำลังอัปเดต…':`${data.length} จุดล่าสุด · เวลาไทย`}</span><span>{data.length?`${number(data.at(-1)!.value)} ${metric.unit}`:'—'}</span></div>
    {data.length>0&&<p className="chart-period">{stamp(data[0].at)} – {stamp(data.at(-1)!.at)}</p>}
  </article>;
}

function TimeChart({data,unit,name}:{data:Point[];unit:string;name:string}) {
  const id=useId();
  const values=data.map(d=>d.value), min=Math.min(...values), max=Math.max(...values);
  const padding=Math.max((max-min)*.18,unit==='ADC'?10:1);
  const low=unit==='°C'?Math.floor(min-padding):Math.max(0,Math.floor(min-padding)), high=unit==='%'&&max<=100?Math.min(100,Math.ceil(max+padding)):Math.ceil(max+padding);
  const first=Date.parse(data[0].at), last=Date.parse(data.at(-1)!.at);
  const points=data.map(d=>({...d,x:last===first?211:62+(Date.parse(d.at)-first)/(last-first)*296,y:185-(d.value-low)/(high-low)*155}));
  const path=points.map(p=>`${p.x},${p.y}`).join(' ');
  const labels=last===first?[{x:211,at:first}]:[0,.5,1].map(f=>({x:62+f*296,at:first+(last-first)*f}));
  return <div className="chart metric-chart"><svg viewBox="0 0 380 230" role="img" aria-label={`กราฟ${name} ${data.length} จุด หน่วย ${unit}`}><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-color)" stopOpacity=".2"/><stop offset="100%" stopColor="var(--chart-color)" stopOpacity="0"/></linearGradient></defs>
    {[0,1,2,3,4].map(i=><g key={i}><line x1="62" x2="358" y1={30+i*38.75} y2={30+i*38.75} className="grid-line"/><text x="53" y={35+i*38.75} textAnchor="end">{unit==='ADC'?Math.round(high-i*(high-low)/4).toLocaleString('th-TH'):number(high-i*(high-low)/4)}</text></g>)}
    {data.length>1&&<><polygon points={`${points[0].x},185 ${path} ${points.at(-1)!.x},185`} fill={`url(#${id})`}/><polyline points={path} fill="none" stroke="var(--chart-color)" strokeWidth="2.5" strokeLinejoin="round"/></>}
    {points.map((p,i)=><circle key={i} cx={p.x} cy={p.y} r={data.length<15?4:2.5} fill="var(--chart-color)"><title>{stamp(p.at)}: {number(p.value)} {unit}</title></circle>)}
    {labels.map((p,i)=><text key={i} x={p.x} y="217" textAnchor={labels.length===1?'middle':i===0?'start':i===labels.length-1?'end':'middle'}>{last-first>86400000?new Date(p.at).toLocaleDateString('th-TH',{timeZone:'Asia/Bangkok',day:'numeric',month:'short'}):new Date(p.at).toLocaleTimeString('th-TH',{timeZone:'Asia/Bangkok',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})}</text>)}
  </svg></div>;
}
