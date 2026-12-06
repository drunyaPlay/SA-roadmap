import {useEffect,useState} from 'react';
import {requestHeaders} from './useStudyStore';

type PairCode={image:string;expiresAt:number};

export default function PairingDialog({onClose}:{onClose:()=>void}){
 const [code,setCode]=useState<PairCode|null>(null);
 const [error,setError]=useState('');
 const [expired,setExpired]=useState(false);
 const [revision,setRevision]=useState(0);
 useEffect(()=>{
  let active=true;
  let timer=0;
  const create=async()=>{
   setCode(null);setError('');setExpired(false);
   try{
    const response=await fetch('/api/pair',{method:'POST',credentials:'same-origin',headers:requestHeaders()});
    if(!response.ok)throw new Error('Не удалось создать код. Проверь облачную синхронизацию.');
    const data=await response.json() as {token?:string;expiresAt?:number};
    if(!data.token||!data.expiresAt)throw new Error('Сервер вернул неполный код подключения.');
    const link=new URL('/#pair='+encodeURIComponent(data.token),window.location.origin).href;
    const QRCode=await import('qrcode');
    const image=await QRCode.toDataURL(link,{width:280,margin:2,errorCorrectionLevel:'M',color:{dark:'#14261d',light:'#ffffff'}});
    if(!active)return;
    setCode({image,expiresAt:data.expiresAt});
    timer=window.setTimeout(()=>setExpired(true),Math.max(0,data.expiresAt-Date.now()));
   }catch(cause){if(active)setError(cause instanceof Error?cause.message:'Не удалось создать QR-код.')}
  };
  void create();
  return()=>{active=false;window.clearTimeout(timer)};
 },[revision]);
 useEffect(()=>{const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape')onClose()};document.addEventListener('keydown',onKey);return()=>document.removeEventListener('keydown',onKey)},[onClose]);
 return <div className="pair-backdrop" onMouseDown={event=>{if(event.target===event.currentTarget)onClose()}}><section className="pair-dialog" role="dialog" aria-modal="true" aria-labelledby="pair-title"><div className="pair-heading"><div><span className="eyebrow">СИНХРОНИЗАЦИЯ</span><h2 id="pair-title">Подключить телефон</h2></div><button autoFocus type="button" className="pair-close" onClick={onClose} aria-label="Закрыть">×</button></div><p>Открой камеру iPhone и наведи её на код. Ссылка откроет этот сайт, а прогресс загрузится из облака.</p><div className="pair-code">{code&&!expired?<img src={code.image} alt="QR-код для одноразового подключения телефона"/>:error?<span role="alert">{error}</span>:expired?<span>Время действия кода истекло</span>:<span>Создаю код…</span>}</div><div className="pair-footer"><span>Код действует 2 минуты и используется один раз.</span><button type="button" onClick={()=>setRevision(value=>value+1)}>Новый код</button></div></section></div>;
}
