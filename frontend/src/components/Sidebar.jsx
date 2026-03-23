import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Upload, Brain, Layers, TrendingUp, MessageSquare, FileSpreadsheet, Zap } from 'lucide-react'

const nav = [
  { label:'Dashboard', icon:LayoutDashboard, to:'/' },
  { label:'Upload Data', icon:Upload, to:'/upload' },
]
const aiNav = [
  { label:'ML Predict', icon:Brain, to:'/ml', color:'#3ecf8e' },
  { label:'Deep Learning', icon:Layers, to:'/deep', color:'#7c6df0' },
  { label:'Forecasting', icon:TrendingUp, to:'/forecast', color:'#f5a623' },
  { label:'RAG Chat', icon:MessageSquare, to:'/rag', color:'#4a9eff' },
]
const reportNav = [{ label:'Power BI Export', icon:FileSpreadsheet, to:'/export' }]

const L = {sidebar:{width:220,minHeight:'100vh',background:'var(--bg2)',borderRight:'1px solid var(--border)',display:'flex',flexDirection:'column',padding:'0 0 24px',flexShrink:0},logo:{padding:'22px 18px 18px',borderBottom:'1px solid var(--border)'},logoRow:{display:'flex',alignItems:'center',gap:10},icon:{width:32,height:32,background:'linear-gradient(135deg,#7c6df0,#4a3db8)',borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center'},name:{fontSize:15,fontWeight:600},badge:{marginTop:5,fontSize:10,color:'var(--text3)',fontFamily:'var(--mono)'},sec:{padding:'18px 18px 6px',fontSize:10,fontWeight:600,color:'var(--text3)',letterSpacing:'0.1em',textTransform:'uppercase'},link:{display:'flex',alignItems:'center',gap:10,padding:'9px 18px',fontSize:13,color:'var(--text2)',textDecoration:'none',transition:'all 0.15s',borderLeft:'2px solid transparent'},active:{color:'var(--text)',background:'var(--bg3)',borderLeft:'2px solid var(--purple)'}}

export default function Sidebar() {
  return (
    <div style={L.sidebar}>
      <div style={L.logo}>
        <div style={L.logoRow}>
          <div style={L.icon}><Zap size={16} color="#fff"/></div>
          <span style={L.name}>SmartDoc AI</span>
        </div>
        <div style={L.badge}>React + FastAPI + ML/DL</div>
      </div>
      <div style={L.sec}>Main</div>
      {nav.map(({label,icon:I,to})=>(
        <NavLink key={to} to={to} end style={({isActive})=>({...L.link,...(isActive?L.active:{})})}>
          <I size={15}/>{label}
        </NavLink>
      ))}
      <div style={L.sec}>AI Modules</div>
      {aiNav.map(({label,icon:I,to,color})=>(
        <NavLink key={to} to={to} style={({isActive})=>({...L.link,...(isActive?L.active:{})})}>
          <I size={15} color={color}/>{label}
        </NavLink>
      ))}
      <div style={L.sec}>Reports</div>
      {reportNav.map(({label,icon:I,to})=>(
        <NavLink key={to} to={to} style={({isActive})=>({...L.link,...(isActive?L.active:{})})}>
          <I size={15}/>{label}
        </NavLink>
      ))}
      <div style={{flex:1}}/>
      <div style={{padding:'0 16px'}}>
        <div style={{background:'var(--bg3)',border:'1px solid var(--border)',borderRadius:'var(--r)',padding:'12px 14px'}}>
          <div style={{fontSize:12,fontWeight:500,marginBottom:4}}>Portfolio Project</div>
          <div style={{fontSize:10,color:'var(--text3)',lineHeight:1.5}}>Data Scientist · AI Developer · AI Engineer</div>
        </div>
      </div>
    </div>
  )
}
