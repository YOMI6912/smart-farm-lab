import {useEffect, useState} from 'react';

const dateFormat = new Intl.DateTimeFormat('th-TH-u-ca-buddhist', {
  timeZone: 'Asia/Bangkok', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', era: 'short',
});
const timeFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Bangkok', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});

export function BangkokClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      clearTimeout(timer);
      if (document.hidden) return;
      setNow(new Date());
      // Re-read wall time on every tick and align to the next real second.
      timer = setTimeout(tick, 1000 - Date.now() % 1000 + 12);
    };
    tick();
    document.addEventListener('visibilitychange', tick);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', tick); };
  }, []);
  const time = timeFormat.format(now);
  return <div className="bangkok-clock">
    <span className="bangkok-date">{dateFormat.format(now)}</span>
    <time dateTime={now.toISOString()} aria-label={`เวลาประเทศไทย ${time}`}>
      <span className="clock-digits" aria-hidden="true">{[...time].map((digit, i) =>
        <span className={digit === ':' ? 'clock-colon' : 'clock-slot'} key={i}>
          <span className="clock-digit" key={digit}>{digit}</span>
        </span>)}</span>
      <span className="clock-zone" aria-hidden="true">เวลาไทย</span>
    </time>
  </div>;
}
