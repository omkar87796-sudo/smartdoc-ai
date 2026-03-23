import { useState } from 'react'
import { FileSpreadsheet, Download, CheckCircle, BarChart2 } from 'lucide-react'

const reports = [
  {id:'ml',name:'ML Model Report',desc:'Accuracy, precision, recall, feature importance',color:'#3ecf8e',sheets:['Summary','Metrics','Feature Importance','Confusion Matrix']},
  {id:'dl',name:'Deep Learning Report',desc:'Training curves, loss, CNN/LSTM results',color:'#7c6df0',sheets:['Model Architecture','Training Loss','Val Accuracy','Predictions']},
  {id:'forecast',name:'Forecast Report',desc:'LSTM predictions, confidence intervals, trends',color:'#f5a623',sheets:['Forecast Data','Error Metrics','Trend Analysis','Seasonality']},
  {id:'rag',name:'RAG Analytics',desc:'Query logs, response quality, chunk stats',color:'#4a9eff',sheets:['Query Log','Response Time','Chunk Stats']},
]

export default function ExportPage() {
  const [exporting, setExporting] = useState(null)
  const [done, setDone] = useState([])

  const exportReport = (id) => {
    setExporting(id)
    setTimeout(()=>{ setDone(d=>[...d,id]); setExporting(null) },2000)
  }

  return (
    <div style={{padding:'28px 32px',overflowY:'auto',height:'100%'}}>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:4}}>
        <FileSpreadsheet size={20} color="var(--green)"/>
        <h1 style={{fontSize:22,fontWeight:600}}>Power BI & Excel Export</h1>
      </div>
      <p style={{color:'var(--text2)',marginBottom:24,fontSize:13}}>Export all AI results as Excel reports ready for Power BI dashboards.</p>

      <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:16,marginBottom:24}}>
        {reports.map(r=>(
          <div key={r.id} style={{background:'var(--bg2)',border:`1px solid ${done.includes(r.id)?r.color+'66':'var(--border)'}`,borderRadius:'var(--r2)',padding:'20px 22px',transition:'border 0.3s'}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
              <div>
                <div style={{fontSize:15,fontWeight:500,marginBottom:4}}>{r.name}</div>
                <div style={{fontSize:12,color:'var(--text2)'}}>{r.desc}</div>
              </div>
              {done.includes(r.id)&&<CheckCircle size={18} color={r.color}/>}
            </div>
            <div style={{marginBottom:14}}>
              <div style={{fontSize:11,color:'var(--text3)',marginBottom:7}}>Sheets included:</div>
              <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
                {r.sheets.map(s=><span key={s} style={{fontSize:10,padding:'3px 8px',borderRadius:20,background:r.color+'18',color:r.color,fontWeight:500}}>{s}</span>)}
              </div>
            </div>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <span style={{fontSize:11,color:'var(--text3)'}}>Excel + Power BI</span>
              <button onClick={()=>exportReport(r.id)} disabled={exporting===r.id} style={{display:'flex',alignItems:'center',gap:6,padding:'7px 14px',background:r.color,color:'#fff',border:'none',borderRadius:8,fontSize:12,fontWeight:500,cursor:'pointer',opacity:exporting===r.id?0.7:1}}>
                <Download size={12}/>{exporting===r.id?'Exporting…':done.includes(r.id)?'Download again':'Export'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',padding:'20px 22px'}}>
        <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:14}}>
          <BarChart2 size={15} color="var(--green)"/>
          <span style={{fontWeight:500}}>How to connect to Power BI</span>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12}}>
          {[{step:'1',title:'Export Excel',desc:'Click Export above — downloads .xlsx with multiple sheets'},
            {step:'2',title:'Open Power BI',desc:'File → Get Data → Excel Workbook → select your file'},
            {step:'3',title:'Load Tables',desc:'Select all sheets in Navigator → click Load'},
            {step:'4',title:'Build Dashboard',desc:'Drag fields to create charts, slicers, KPI cards'},
          ].map(({step,title,desc})=>(
            <div key={step} style={{padding:'13px 14px',background:'var(--bg3)',borderRadius:'var(--r)',border:'1px solid var(--border)'}}>
              <div style={{width:22,height:22,borderRadius:6,background:'var(--green)22',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:600,color:'var(--green)',marginBottom:8}}>{step}</div>
              <div style={{fontSize:13,fontWeight:500,marginBottom:5}}>{title}</div>
              <div style={{fontSize:11,color:'var(--text2)',lineHeight:1.5}}>{desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
