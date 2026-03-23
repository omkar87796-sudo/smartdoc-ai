import { useState, useEffect } from 'react'
import { TrendingUp } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import api from '../api/axios'

const tip = ({active,payload,label}) => {
  if(!active||!payload?.length) return null
  return <div style={{background:'var(--bg3)',border:'1px solid var(--border)',borderRadius:8,padding:'8px 12px',fontSize:12}}><div style={{marginBottom:3,color:'var(--text2)'}}>{label}</div>{payload.map(p=><div key={p.name} style={{color:p.color}}>{p.name}: {p.value}</div>)}</div>
}

export default function Forecasting() {
  const [model, setModel] = useState('LSTM')
  const [horizon, setHorizon] = useState(3)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [files, setFiles] = useState([])
  const [fileId, setFileId] = useState('')

  useEffect(()=>{ api.get('/upload/list').then(r=>setFiles(r.data.filter(f=>['CSV','Excel'].includes(f.type)))).catch(()=>{}) },[])

  const run = async () => {
    setLoading(true); setError(null); setResult(null)
    try {
      const {data} = await api.post('/forecast/predict',{file_id:fileId||null,model,horizon})
      setResult(data)
    } catch(e) { setError(e.response?.data?.detail||'Forecasting error') }
    setLoading(false)
  }

  const chartData = result ? [
    ...result.historical.map((v,i)=>({t:`T${i+1}`,actual:v})),
    ...result.forecasts.map((v,i)=>({t:`F${i+1}`,forecast:v}))
  ] : []

  return (
    <div style={{padding:'28px 32px',overflowY:'auto',height:'100%'}}>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:4}}>
        <TrendingUp size={20} color="var(--amber)"/>
        <h1 style={{fontSize:22,fontWeight:600}}>Time Series Forecasting</h1>
      </div>
      <p style={{color:'var(--text2)',marginBottom:22,fontSize:13}}>Real trend + seasonality forecasting with LSTM/GRU-style models.</p>

      <div style={{display:'grid',gridTemplateColumns:'250px 1fr',gap:22}}>
        <div style={{display:'flex',flexDirection:'column',gap:14}}>
          <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',padding:20}}>
            <div style={{fontWeight:500,marginBottom:16}}>Settings</div>
            <div style={{marginBottom:14}}>
              <div style={{fontSize:12,color:'var(--text2)',marginBottom:8}}>Architecture</div>
              {['LSTM','GRU','LSTM + Attention'].map(m=>(
                <label key={m} style={{display:'flex',alignItems:'center',gap:8,marginBottom:8,cursor:'pointer',fontSize:13}}>
                  <input type="radio" name="m" checked={model===m} onChange={()=>setModel(m)} style={{accentColor:'var(--amber)'}}/>
                  <span style={{color:model===m?'var(--text)':'var(--text2)'}}>{m}</span>
                </label>
              ))}
            </div>
            <div style={{marginBottom:14}}>
              <div style={{fontSize:12,color:'var(--text2)',marginBottom:8}}>Horizon: <span style={{color:'var(--amber)',fontFamily:'var(--mono)'}}>{horizon} steps</span></div>
              <input type="range" min={1} max={12} value={horizon} onChange={e=>setHorizon(+e.target.value)} style={{width:'100%',accentColor:'var(--amber)'}}/>
            </div>
            <div style={{marginBottom:16}}>
              <div style={{fontSize:12,color:'var(--text2)',marginBottom:8}}>Dataset</div>
              <select value={fileId} onChange={e=>setFileId(e.target.value)} style={{width:'100%',padding:'7px 10px',background:'var(--bg3)',border:'1px solid var(--border)',borderRadius:8,color:'var(--text)',fontSize:12}}>
                <option value="">Use sample data</option>
                {files.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
            <button onClick={run} disabled={loading} style={{width:'100%',padding:10,background:'var(--amber)',color:'#fff',border:'none',borderRadius:10,fontWeight:500,fontSize:13,cursor:'pointer',opacity:loading?0.7:1}}>
              {loading?'Forecasting…':'Run Forecast'}
            </button>
            {error&&<div style={{marginTop:10,fontSize:12,color:'var(--red)',padding:8,background:'var(--red)18',borderRadius:8}}>{error}</div>}
          </div>
          {result&&(
            <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',padding:18}}>
              <div style={{fontWeight:500,marginBottom:10}}>Error metrics</div>
              {Object.entries(result.metrics).map(([k,v])=>(
                <div key={k} style={{display:'flex',justifyContent:'space-between',marginBottom:8,fontSize:13}}>
                  <span style={{color:'var(--text2)'}}>{k}</span>
                  <span style={{fontFamily:'var(--mono)',color:'var(--amber)'}}>{v}</span>
                </div>
              ))}
              <div style={{marginTop:8,paddingTop:8,borderTop:'1px solid var(--border)',fontSize:12,color:result.trend_direction==='upward'?'var(--green)':'var(--red)'}}>
                {result.trend_direction==='upward'?'↑':'↓'} {result.trend_direction} trend
              </div>
            </div>
          )}
        </div>

        <div style={{display:'flex',flexDirection:'column',gap:18}}>
          <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',padding:'20px 22px'}}>
            <div style={{fontWeight:500,marginBottom:4}}>{model} Forecast</div>
            <div style={{fontSize:12,color:'var(--text2)',marginBottom:18}}>{result?`${result.data_points} historical → ${result.horizon} step forecast`:'Click Run Forecast to see predictions'}</div>
            {result?(
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={chartData}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3"/>
                  <XAxis dataKey="t" tick={{fill:'var(--text3)',fontSize:10}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fill:'var(--text3)',fontSize:11}} axisLine={false} tickLine={false} domain={['auto','auto']}/>
                  <Tooltip content={tip}/>
                  <ReferenceLine x={`T${result.historical.length}`} stroke="var(--border2)" strokeDasharray="4 4" label={{value:'Today',fill:'var(--text3)',fontSize:10}}/>
                  <Line type="monotone" dataKey="actual" stroke="#4a9eff" strokeWidth={2.5} dot={{r:3,fill:'#4a9eff'}} connectNulls={false} name="Actual"/>
                  <Line type="monotone" dataKey="forecast" stroke="var(--amber)" strokeWidth={2} strokeDasharray="6 3" dot={{r:4,fill:'var(--amber)'}} name="Forecast"/>
                </LineChart>
              </ResponsiveContainer>
            ):(
              <div style={{height:240,display:'flex',alignItems:'center',justifyContent:'center',border:'1px dashed var(--border2)',borderRadius:10}}>
                <div style={{textAlign:'center',color:'var(--text3)'}}><TrendingUp size={28} style={{margin:'0 auto 8px'}}/><div style={{fontSize:13}}>Run forecast to see chart</div></div>
              </div>
            )}
          </div>
          {result?.forecasts&&(
            <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',padding:'18px 22px'}}>
              <div style={{fontWeight:500,marginBottom:12}}>Forecast values with confidence intervals</div>
              <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
                {result.forecasts.map((v,i)=>(
                  <div key={i} style={{padding:'10px 14px',background:'var(--bg3)',borderRadius:10,border:'1px solid var(--border)',minWidth:90}}>
                    <div style={{fontSize:11,color:'var(--text3)',marginBottom:3}}>Step {i+1}</div>
                    <div style={{fontSize:20,fontWeight:600,color:'var(--amber)'}}>{v}</div>
                    <div style={{fontSize:10,color:'var(--text3)',marginTop:3}}>{result.ci_lower[i]} – {result.ci_upper[i]}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
