import { useState, useEffect } from 'react'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { FileText, Brain, Activity, MessageSquare, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import api from '../api/axios'

const areaData = [
  {day:'Mon',predictions:45},{day:'Tue',predictions:78},{day:'Wed',predictions:62},
  {day:'Thu',predictions:95},{day:'Fri',predictions:110},{day:'Sat',predictions:88},{day:'Sun',predictions:124},
]
const modelData = [
  {name:'RF',acc:94},{name:'LSTM',acc:87},{name:'CNN',acc:91},{name:'Trans',acc:89},{name:'KMeans',acc:82},{name:'ANN',acc:88},
]
const pieData = [
  {name:'Supervised ML',value:38,color:'#3ecf8e'},{name:'Deep Learning',value:27,color:'#7c6df0'},
  {name:'RAG Chat',value:22,color:'#4a9eff'},{name:'Forecasting',value:13,color:'#f5a623'},
]
const recentFiles = [
  {name:'sales_q4_2024.csv',type:'ML',status:'done',acc:'94.2%'},
  {name:'product_images.zip',type:'CNN',status:'done',acc:'91.0%'},
  {name:'annual_report.pdf',type:'RAG',status:'done',acc:'—'},
  {name:'stock_prices.csv',type:'LSTM',status:'running',acc:'—'},
  {name:'customer_data.xlsx',type:'Cluster',status:'done',acc:'82.3%'},
]
const typeColors = {ML:'#3ecf8e',CNN:'#7c6df0',RAG:'#4a9eff',LSTM:'#f5a623',Cluster:'#2dd4bf'}
const tip = ({active,payload}) => {
  if(!active||!payload?.length) return null
  return <div style={{background:'var(--bg3)',border:'1px solid var(--border)',borderRadius:8,padding:'8px 12px',fontSize:12}}>{payload.map(p=><div key={p.name} style={{color:p.color}}>{p.name}: {p.value}</div>)}</div>
}

export default function Dashboard() {
  const [stats, setStats] = useState({files_processed:48,predictions_made:1204,avg_accuracy:94.2,rag_queries:317})
  useEffect(()=>{ api.get('/dashboard/stats').then(r=>setStats(r.data)).catch(()=>{}) },[])

  return (
    <div style={{padding:'28px 32px',overflowY:'auto',height:'100%'}}>
      <div style={{marginBottom:24}}>
        <h1 style={{fontSize:22,fontWeight:600,marginBottom:4}}>Overview</h1>
        <p style={{color:'var(--text2)',fontSize:13}}>All your AI models, data and predictions in one place.</p>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginBottom:24}}>
        {[
          {label:'Files Processed',val:stats.files_processed,change:'+12 this week',up:true,icon:FileText,color:'#4a9eff'},
          {label:'ML Accuracy',val:stats.avg_accuracy+'%',change:'+1.3% vs last',up:true,icon:Brain,color:'#7c6df0'},
          {label:'Predictions Made',val:stats.predictions_made?.toLocaleString(),change:'+87 today',up:true,icon:Activity,color:'#3ecf8e'},
          {label:'RAG Queries',val:stats.rag_queries,change:'1.2s avg latency',up:false,icon:MessageSquare,color:'#f5a623'},
        ].map(({label,val,change,up,icon:Icon,color})=>(
          <div key={label} style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',padding:'18px 20px'}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
              <span style={{fontSize:12,color:'var(--text2)'}}>{label}</span>
              <div style={{width:30,height:30,borderRadius:8,background:color+'18',display:'flex',alignItems:'center',justifyContent:'center'}}>
                <Icon size={14} color={color}/>
              </div>
            </div>
            <div style={{fontSize:24,fontWeight:600,marginBottom:5}}>{val}</div>
            <div style={{fontSize:11,color:up?'var(--green)':'var(--amber)',display:'flex',alignItems:'center',gap:3}}>
              {up?<ArrowUpRight size={11}/>:<ArrowDownRight size={11}/>}{change}
            </div>
          </div>
        ))}
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:18,marginBottom:18}}>
        <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',padding:'20px 22px'}}>
          <div style={{marginBottom:14,fontWeight:500,fontSize:13}}>Daily predictions this week</div>
          <ResponsiveContainer width="100%" height={170}>
            <AreaChart data={areaData}>
              <defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#7c6df0" stopOpacity={0.3}/><stop offset="95%" stopColor="#7c6df0" stopOpacity={0}/></linearGradient></defs>
              <XAxis dataKey="day" tick={{fill:'#5a5a72',fontSize:11}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:'#5a5a72',fontSize:11}} axisLine={false} tickLine={false}/>
              <Tooltip content={tip}/>
              <Area type="monotone" dataKey="predictions" stroke="#7c6df0" strokeWidth={2} fill="url(#pg)"/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',padding:'20px 22px'}}>
          <div style={{marginBottom:14,fontWeight:500,fontSize:13}}>Model accuracy comparison</div>
          <ResponsiveContainer width="100%" height={170}>
            <BarChart data={modelData} barSize={16}>
              <XAxis dataKey="name" tick={{fill:'#5a5a72',fontSize:10}} axisLine={false} tickLine={false}/>
              <YAxis domain={[75,100]} tick={{fill:'#5a5a72',fontSize:10}} axisLine={false} tickLine={false}/>
              <Tooltip content={tip}/>
              <Bar dataKey="acc" fill="#3ecf8e" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 280px',gap:18}}>
        <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',padding:'20px 22px'}}>
          <div style={{marginBottom:14,fontWeight:500,fontSize:13}}>Recent files</div>
          <table style={{width:'100%',borderCollapse:'collapse'}}>
            <thead><tr style={{borderBottom:'1px solid var(--border)'}}>
              {['File','Model','Accuracy','Status'].map(h=><th key={h} style={{textAlign:'left',padding:'0 0 8px',fontSize:11,color:'var(--text3)',fontWeight:500}}>{h}</th>)}
            </tr></thead>
            <tbody>{recentFiles.map(f=>(
              <tr key={f.name} style={{borderBottom:'1px solid var(--border)'}}>
                <td style={{padding:'9px 0',fontSize:12,fontFamily:'var(--mono)'}}>{f.name}</td>
                <td><span style={{fontSize:10,padding:'2px 7px',borderRadius:20,background:typeColors[f.type]+'22',color:typeColors[f.type],fontWeight:500}}>{f.type}</span></td>
                <td style={{fontSize:12,color:'var(--text2)'}}>{f.acc}</td>
                <td><span style={{fontSize:11,color:f.status==='done'?'var(--green)':'var(--amber)'}}>● {f.status}</span></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',padding:'20px 22px'}}>
          <div style={{marginBottom:12,fontWeight:500,fontSize:13}}>Usage by module</div>
          <ResponsiveContainer width="100%" height={150}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={42} outerRadius={68} paddingAngle={3} dataKey="value">
                {pieData.map((e,i)=><Cell key={i} fill={e.color}/>)}
              </Pie>
              <Tooltip content={tip}/>
            </PieChart>
          </ResponsiveContainer>
          <div style={{display:'flex',flexDirection:'column',gap:6,marginTop:6}}>
            {pieData.map(d=>(
              <div key={d.name} style={{display:'flex',justifyContent:'space-between',fontSize:11}}>
                <div style={{display:'flex',alignItems:'center',gap:7}}>
                  <div style={{width:7,height:7,borderRadius:2,background:d.color}}/>
                  <span style={{color:'var(--text2)'}}>{d.name}</span>
                </div>
                <span style={{fontWeight:500}}>{d.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
