import { useState, useRef, useEffect } from 'react'
import { MessageSquare, Send, FileText, Bot, User, Zap } from 'lucide-react'
import api from '../api/axios'

export default function RagChat() {
  const [messages, setMessages] = useState([{role:'ai',text:'Hello! Select a document below then ask me anything about it. I will search through the real file content and answer your question.'}])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [files, setFiles] = useState([])
  const [activeFile, setActiveFile] = useState(null)
  const [indexing, setIndexing] = useState(false)
  const bottomRef = useRef(null)

  useEffect(()=>{ bottomRef.current?.scrollIntoView({behavior:'smooth'}) },[messages])
  useEffect(()=>{ api.get('/upload/list').then(r=>setFiles(r.data)).catch(()=>{}) },[])

  const selectFile = async (file) => {
    setActiveFile(file); setIndexing(true)
    try {
      await api.post(`/rag/index?file_id=${file.id}`)
      setMessages(m=>[...m,{role:'ai',text:`Indexed "${file.name}". Now ask me anything about this document!`}])
    } catch {
      setMessages(m=>[...m,{role:'ai',text:`Ready to answer questions about "${file.name}".`}])
    }
    setIndexing(false)
  }

  const send = async () => {
    if(!input.trim()||loading) return
    const q = input.trim()
    setMessages(m=>[...m,{role:'user',text:q}]); setInput(''); setLoading(true)
    try {
      const {data} = await api.post('/rag/chat',{question:q,file_id:activeFile?.id||null})
      setMessages(m=>[...m,{role:'ai',text:data.answer,doc:data.document}])
    } catch {
      setMessages(m=>[...m,{role:'ai',text:'Error getting answer. Make sure the backend is running on port 8000.'}])
    }
    setLoading(false)
  }

  return (
    <div style={{padding:'28px 32px',height:'100%',display:'flex',flexDirection:'column'}}>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:4}}>
        <MessageSquare size={20} color="var(--blue)"/>
        <h1 style={{fontSize:22,fontWeight:600}}>RAG Document Chat</h1>
      </div>
      <p style={{color:'var(--text2)',marginBottom:16,fontSize:13}}>Ask real questions about your uploaded documents.</p>

      <div style={{display:'grid',gridTemplateColumns:'210px 1fr',gap:18,flex:1,minHeight:0}}>
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',padding:14}}>
            <div style={{fontSize:11,fontWeight:500,color:'var(--text2)',marginBottom:10}}>Select document</div>
            {files.length===0&&<div style={{fontSize:11,color:'var(--text3)'}}>No files yet. Upload first.</div>}
            {files.map(f=>(
              <button key={f.id} onClick={()=>selectFile(f)} style={{width:'100%',padding:'9px 10px',borderRadius:8,cursor:'pointer',textAlign:'left',marginBottom:6,background:activeFile?.id===f.id?'var(--blue)18':'var(--bg3)',border:`1px solid ${activeFile?.id===f.id?'var(--blue)':'var(--border)'}`}}>
                <div style={{display:'flex',alignItems:'center',gap:7,marginBottom:2}}>
                  <FileText size={11} color="var(--blue)"/>
                  <span style={{fontSize:11,fontFamily:'var(--mono)',color:'var(--text)',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',maxWidth:140}}>{f.name}</span>
                </div>
                <div style={{fontSize:10,color:'var(--text3)'}}>{f.type} · {f.size}</div>
              </button>
            ))}
          </div>
          <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',padding:14}}>
            <div style={{fontSize:11,color:'var(--text3)',marginBottom:8}}>Try asking</div>
            {['What columns are in this file?','Give me a summary','What are the statistics?','How many rows?','What is the average value?'].map(q=>(
              <button key={q} onClick={()=>setInput(q)} style={{display:'block',width:'100%',textAlign:'left',padding:'6px 8px',marginBottom:5,background:'var(--bg3)',border:'1px solid var(--border)',borderRadius:7,fontSize:11,color:'var(--text2)',cursor:'pointer'}}>"{q}"</button>
            ))}
          </div>
          <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',padding:14}}>
            <div style={{fontSize:11,color:'var(--text3)',marginBottom:8}}>RAG pipeline</div>
            {['File chunking','Keyword search','Context retrieval','Answer generation'].map((s,i)=>(
              <div key={s} style={{display:'flex',gap:8,alignItems:'center',marginBottom:7}}>
                <div style={{width:16,height:16,borderRadius:4,background:'var(--blue)22',display:'flex',alignItems:'center',justifyContent:'center',fontSize:9,color:'var(--blue)',fontWeight:600}}>{i+1}</div>
                <span style={{fontSize:11,color:'var(--text2)'}}>{s}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{display:'flex',flexDirection:'column',background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',overflow:'hidden'}}>
          {activeFile&&(
            <div style={{padding:'10px 16px',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',gap:8,background:'var(--bg3)'}}>
              <Zap size={12} color="var(--blue)"/>
              <span style={{fontSize:12,color:'var(--text2)'}}>{indexing?'Indexing document…':`Chatting with: ${activeFile.name}`}</span>
            </div>
          )}
          <div style={{flex:1,overflowY:'auto',padding:'18px 18px',display:'flex',flexDirection:'column',gap:14}}>
            {messages.map((m,i)=>(
              <div key={i} style={{display:'flex',gap:10,flexDirection:m.role==='user'?'row-reverse':'row',alignItems:'flex-start'}}>
                <div style={{width:28,height:28,borderRadius:8,flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center',background:m.role==='ai'?'var(--blue)22':'var(--purple)22'}}>
                  {m.role==='ai'?<Bot size={13} color="var(--blue)"/>:<User size={13} color="var(--purple)"/>}
                </div>
                <div style={{maxWidth:'82%',padding:'10px 14px',borderRadius:m.role==='user'?'14px 4px 14px 14px':'4px 14px 14px 14px',background:m.role==='user'?'var(--purple)22':'var(--bg3)',border:`1px solid ${m.role==='user'?'var(--purple)44':'var(--border)'}`,fontSize:13,lineHeight:1.6,whiteSpace:'pre-wrap'}}>
                  {m.text}
                </div>
              </div>
            ))}
            {loading&&(
              <div style={{display:'flex',gap:10}}>
                <div style={{width:28,height:28,borderRadius:8,background:'var(--blue)22',display:'flex',alignItems:'center',justifyContent:'center'}}><Bot size={13} color="var(--blue)"/></div>
                <div style={{padding:'10px 14px',background:'var(--bg3)',border:'1px solid var(--border)',borderRadius:'4px 14px 14px 14px',display:'flex',gap:5,alignItems:'center'}}>
                  {[0,1,2].map(i=><div key={i} style={{width:6,height:6,borderRadius:3,background:'var(--blue)',animation:`bounce 1s ease-in-out ${i*0.2}s infinite`}}/>)}
                </div>
              </div>
            )}
            <div ref={bottomRef}/>
          </div>
          <div style={{padding:'12px 14px',borderTop:'1px solid var(--border)',display:'flex',gap:10}}>
            <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder={activeFile?`Ask about ${activeFile.name}…`:'Select a document then ask a question…'} style={{flex:1,padding:'9px 12px',background:'var(--bg3)',border:'1px solid var(--border)',borderRadius:10,color:'var(--text)',fontSize:13}}/>
            <button onClick={send} disabled={loading||!input.trim()} style={{padding:'9px 14px',background:'var(--blue)',color:'#fff',border:'none',borderRadius:10,cursor:'pointer',display:'flex',alignItems:'center',gap:6,fontSize:13,fontWeight:500,opacity:loading||!input.trim()?0.5:1}}>
              <Send size={13}/>Send
            </button>
          </div>
        </div>
      </div>
      <style>{`@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}`}</style>
    </div>
  )
}
