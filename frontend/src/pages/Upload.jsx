import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { UploadCloud, FileText, CheckCircle, Loader, X } from 'lucide-react'
import api from '../api/axios'

const typeColor = {CSV:'#3ecf8e',Excel:'#3ecf8e',PDF:'#4a9eff',Image:'#7c6df0',File:'#5a5a72'}
const typeMap = {'text/csv':'CSV','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':'Excel','application/pdf':'PDF','image/png':'Image','image/jpeg':'Image'}

export default function Upload() {
  const [files, setFiles] = useState([])
  const [selected, setSelected] = useState(null)

  const onDrop = useCallback(async (accepted) => {
    for (const file of accepted) {
      const tid = Math.random().toString(36).slice(2)
      const type = typeMap[file.type] || 'File'
      setFiles(f=>[...f,{id:tid,name:file.name,size:(file.size/1024).toFixed(1)+' KB',type,status:'uploading',columns:[],preview:[],rows:0}])
      try {
        const form = new FormData()
        form.append('file', file)
        const {data} = await api.post('/upload/', form)
        setFiles(f=>f.map(x=>x.id===tid?{...x,...data,status:'done'}:x))
      } catch {
        setFiles(f=>f.map(x=>x.id===tid?{...x,status:'error'}:x))
      }
    }
  },[])

  const {getRootProps,getInputProps,isDragActive} = useDropzone({
    onDrop,
    accept:{'text/csv':[],'application/pdf':[],'image/*':[],'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':[]}
  })

  const remove = async (id) => {
    try { await api.delete(`/upload/${id}`) } catch {}
    setFiles(f=>f.filter(x=>x.id!==id))
    if(selected?.id===id) setSelected(null)
  }

  return (
    <div style={{padding:'28px 32px',overflowY:'auto',height:'100%'}}>
      <h1 style={{fontSize:22,fontWeight:600,marginBottom:4}}>Upload Data</h1>
      <p style={{color:'var(--text2)',marginBottom:22,fontSize:13}}>Upload CSV, Excel, PDF or images. Files are processed by real AI models.</p>

      <div {...getRootProps()} style={{border:`2px dashed ${isDragActive?'var(--purple)':'var(--border2)'}`,borderRadius:'var(--r2)',padding:'44px 32px',textAlign:'center',cursor:'pointer',background:isDragActive?'var(--bg3)':'var(--bg2)',transition:'all 0.2s',marginBottom:22}}>
        <input {...getInputProps()}/>
        <UploadCloud size={36} color={isDragActive?'var(--purple)':'var(--text3)'} style={{margin:'0 auto 12px'}}/>
        <div style={{fontSize:15,fontWeight:500,marginBottom:4}}>{isDragActive?'Drop here!':'Drag & drop your files'}</div>
        <div style={{fontSize:12,color:'var(--text2)'}}>CSV · Excel · PDF · PNG/JPG</div>
      </div>

      {files.length>0 && (
        <div style={{display:'grid',gridTemplateColumns:selected?.columns?.length>0?'1fr 1fr':'1fr',gap:18}}>
          <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',overflow:'hidden'}}>
            <div style={{padding:'12px 18px',borderBottom:'1px solid var(--border)',fontSize:13,fontWeight:500}}>Files ({files.length})</div>
            {files.map(f=>(
              <div key={f.id} onClick={()=>f.status==='done'&&setSelected(f)} style={{display:'flex',alignItems:'center',gap:12,padding:'11px 18px',borderBottom:'1px solid var(--border)',cursor:f.status==='done'?'pointer':'default',background:selected?.id===f.id?'var(--bg3)':'transparent'}}>
                <FileText size={15} color={typeColor[f.type]}/>
                <div style={{flex:1}}>
                  <div style={{fontSize:12,fontFamily:'var(--mono)'}}>{f.name}</div>
                  <div style={{fontSize:10,color:'var(--text3)',marginTop:2}}>{f.size}{f.rows?` · ${f.rows} rows`:''}</div>
                </div>
                <span style={{fontSize:10,padding:'2px 8px',borderRadius:20,background:typeColor[f.type]+'22',color:typeColor[f.type],fontWeight:500}}>{f.type}</span>
                {f.status==='uploading'&&<Loader size={13} color="var(--purple)" style={{animation:'spin 1s linear infinite'}}/>}
                {f.status==='done'&&<CheckCircle size={13} color="var(--green)"/>}
                {f.status==='error'&&<span style={{fontSize:10,color:'var(--red)'}}>error</span>}
                <button onClick={e=>{e.stopPropagation();remove(f.id)}} style={{background:'none',border:'none',cursor:'pointer',color:'var(--text3)'}}><X size={13}/></button>
              </div>
            ))}
          </div>
          {selected?.columns?.length>0&&(
            <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',overflow:'hidden'}}>
              <div style={{padding:'12px 18px',borderBottom:'1px solid var(--border)',fontSize:13,fontWeight:500}}>Preview: {selected.name}</div>
              <div style={{overflowX:'auto',padding:14}}>
                <table style={{width:'100%',borderCollapse:'collapse',fontSize:11}}>
                  <thead><tr>{selected.columns.map(c=><th key={c} style={{padding:'5px 10px',textAlign:'left',color:'var(--text3)',borderBottom:'1px solid var(--border)',fontFamily:'var(--mono)',whiteSpace:'nowrap'}}>{c}</th>)}</tr></thead>
                  <tbody>{selected.preview.map((row,i)=>(
                    <tr key={i}>{row.map((cell,j)=><td key={j} style={{padding:'5px 10px',color:'var(--text2)',borderBottom:'1px solid var(--border)',fontFamily:'var(--mono)',whiteSpace:'nowrap',maxWidth:120,overflow:'hidden',textOverflow:'ellipsis'}}>{String(cell)}</td>)}</tr>
                  ))}</tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      <div style={{marginTop:22,display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:14}}>
        {[{type:'CSV / Excel',desc:'ML predictions, clustering, forecasting',color:'#3ecf8e'},{type:'PDF',desc:'RAG chat — ask questions about document',color:'#4a9eff'},{type:'Image (PNG/JPG)',desc:'CNN image classification',color:'#7c6df0'}].map(({type,desc,color})=>(
          <div key={type} style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r)',padding:'14px 16px'}}>
            <div style={{fontSize:12,fontWeight:500,color,marginBottom:5}}>{type}</div>
            <div style={{fontSize:11,color:'var(--text2)',lineHeight:1.5}}>{desc}</div>
          </div>
        ))}
      </div>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}
