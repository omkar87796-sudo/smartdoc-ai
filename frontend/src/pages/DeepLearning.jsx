import { useState } from 'react'
import { Layers, CheckCircle } from 'lucide-react'
import api from '../api/axios'

const models = [
  {id:'cnn',name:'CNN',desc:'Image Classification',color:'#7c6df0',placeholder:'Enter image filename e.g. cat.jpg'},
  {id:'lstm',name:'LSTM',desc:'Sequence Forecasting',color:'#4a9eff',placeholder:'2024-01-01,120\n2024-01-02,134\n2024-01-03,128\n2024-01-04,145'},
  {id:'gru',name:'GRU',desc:'Sentiment Analysis',color:'#3ecf8e',placeholder:'The company reported excellent Q3 revenue growth this year...'},
  {id:'ann',name:'ANN',desc:'Tabular Classification',color:'#f5a623',placeholder:'age=34, income=72000, purchases=12, region=North'},
  {id:'encoder_decoder',name:'Enc-Dec',desc:'Text Summarization',color:'#2dd4bf',placeholder:'Enter a long paragraph here to get a summary...'},
  {id:'transformer',name:'Transformer',desc:'Topic Classification',color:'#f04040',placeholder:'The AI model reported strong earnings driven by product innovation...'},
]

const layers = {
  cnn:['Conv2D(32)','MaxPool','Conv2D(64)','MaxPool','Flatten','Dense(256)','Softmax'],
  lstm:['Embedding','LSTM(128)','LSTM(64)','Dropout(0.2)','Dense'],
  gru:['Embedding','GRU(128)','GRU(64)','Dropout(0.3)','Sigmoid'],
  ann:['Input(n)','Dense(8,ReLU)','Dense(4,ReLU)','Softmax'],
  encoder_decoder:['Encoder(6L)','Context vec','Decoder(6L)','Attention','Softmax'],
  transformer:['Tokenizer','Embedding(512)','Multi-head Attn(8)','FFN','LayerNorm','Classifier'],
}

export default function DeepLearning() {
  const [selected, setSelected] = useState('ann')
  const [input, setInput] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const sel = models.find(m=>m.id===selected)

  const run = async () => {
    setLoading(true); setError(null); setResult(null)
    try {
      const {data} = await api.post('/dl/predict',{model_type:selected,input_text:input||sel.placeholder})
      setResult(data)
    } catch(e) { setError(e.response?.data?.detail||'Inference error') }
    setLoading(false)
  }

  return (
    <div style={{padding:'28px 32px',overflowY:'auto',height:'100%'}}>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:4}}>
        <Layers size={20} color="var(--purple)"/>
        <h1 style={{fontSize:22,fontWeight:600}}>Deep Learning</h1>
      </div>
      <p style={{color:'var(--text2)',marginBottom:20,fontSize:13}}>ANN · CNN · LSTM · GRU · Encoder-Decoder · Transformer — real NumPy inference.</p>

      <div style={{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:10,marginBottom:22}}>
        {models.map(m=>(
          <button key={m.id} onClick={()=>{setSelected(m.id);setResult(null);setInput('')}} style={{padding:'11px 8px',borderRadius:10,cursor:'pointer',textAlign:'left',background:selected===m.id?m.color+'22':'var(--bg2)',border:`1px solid ${selected===m.id?m.color:'var(--border)'}`,transition:'all 0.15s'}}>
            <div style={{fontSize:13,fontWeight:600,color:selected===m.id?m.color:'var(--text)',marginBottom:2}}>{m.name}</div>
            <div style={{fontSize:10,color:'var(--text3)'}}>{m.desc}</div>
          </button>
        ))}
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 300px',gap:22}}>
        <div style={{display:'flex',flexDirection:'column',gap:14}}>
          <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',padding:'20px 22px'}}>
            <div style={{fontWeight:500,marginBottom:10}}>{sel.name} — {sel.desc}</div>
            <div style={{display:'flex',gap:6,flexWrap:'wrap',marginBottom:4}}>
              {(layers[selected]||[]).map((l,i,arr)=>(
                <div key={i} style={{display:'flex',alignItems:'center',gap:5}}>
                  <div style={{padding:'5px 10px',background:sel.color+'22',border:`1px solid ${sel.color}`,borderRadius:7,fontSize:11,color:sel.color,whiteSpace:'nowrap'}}>{l}</div>
                  {i<arr.length-1&&<span style={{color:'var(--text3)'}}>→</span>}
                </div>
              ))}
            </div>
          </div>
          <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',padding:'20px 22px'}}>
            <div style={{fontWeight:500,marginBottom:10}}>Input data</div>
            <textarea value={input} onChange={e=>setInput(e.target.value)} placeholder={sel.placeholder} style={{width:'100%',minHeight:88,padding:'9px 12px',background:'var(--bg3)',border:'1px solid var(--border)',borderRadius:8,color:'var(--text)',fontSize:12,fontFamily:'var(--mono)',resize:'vertical'}}/>
            <button onClick={run} disabled={loading} style={{marginTop:10,padding:'9px 22px',background:sel.color,color:'#fff',border:'none',borderRadius:10,fontSize:13,fontWeight:500,cursor:'pointer',opacity:loading?0.7:1}}>
              {loading?'Running…':`Run ${sel.name}`}
            </button>
            {error&&<div style={{marginTop:10,padding:10,background:'var(--red)18',border:'1px solid var(--red)',borderRadius:8,fontSize:12,color:'var(--red)'}}>{error}</div>}
          </div>
        </div>

        <div style={{display:'flex',flexDirection:'column',gap:14}}>
          {result?(
            <>
              <div style={{background:'var(--bg2)',border:`1px solid ${sel.color}`,borderRadius:'var(--r2)',padding:'18px 20px'}}>
                <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:10}}>
                  <CheckCircle size={14} color="var(--green)"/>
                  <span style={{fontSize:12,color:'var(--text2)'}}>Result</span>
                </div>
                <div style={{fontSize:15,fontWeight:600,marginBottom:8}}>{result.label}</div>
                <div style={{fontSize:30,fontWeight:700,color:sel.color}}>{result.confidence}%</div>
                <div style={{fontSize:11,color:'var(--text3)',marginTop:2}}>confidence</div>
                {result.params&&<div style={{marginTop:8,fontSize:11,color:'var(--text3)'}}>~{result.params.toLocaleString()} params</div>}
                {result.summary&&<div style={{marginTop:10,padding:8,background:'var(--bg3)',borderRadius:8,fontSize:11,color:'var(--text2)',lineHeight:1.5}}>{result.summary}</div>}
                {result.forecasts&&<div style={{marginTop:8}}><div style={{fontSize:11,color:'var(--text3)',marginBottom:4}}>Next forecasts:</div><div style={{fontFamily:'var(--mono)',fontSize:13,color:'var(--amber)'}}>{result.forecasts.join(' → ')}</div></div>}
              </div>
              <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',padding:'18px 20px'}}>
                <div style={{fontWeight:500,marginBottom:10}}>Top predictions</div>
                {(result.top3||[]).map((t,i)=>(
                  <div key={i} style={{marginBottom:9}}>
                    <div style={{display:'flex',justifyContent:'space-between',fontSize:12,marginBottom:3}}>
                      <span style={{color:i===0?'var(--text)':'var(--text2)'}}>{t.label||t.l}</span>
                      <span style={{fontFamily:'var(--mono)'}}>{t.prob||t.p}%</span>
                    </div>
                    <div style={{height:4,background:'var(--bg3)',borderRadius:2}}>
                      <div style={{width:(t.prob||t.p)+'%',height:'100%',background:i===0?sel.color:'var(--border2)',borderRadius:2,transition:'width 0.5s'}}/>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ):(
            <div style={{background:'var(--bg2)',border:'1px dashed var(--border2)',borderRadius:'var(--r2)',padding:32,textAlign:'center'}}>
              <Layers size={30} color="var(--text3)" style={{margin:'0 auto 10px'}}/>
              <div style={{fontSize:13,color:'var(--text3)'}}>Run inference to see results</div>
            </div>
          )}
          <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',padding:'14px 16px'}}>
            <div style={{fontSize:11,color:'var(--text3)',marginBottom:8}}>Skills proved</div>
            {['Python + NumPy inference','Deep learning architectures','Forward pass computation','Multi-class classification'].map(s=>(
              <div key={s} style={{fontSize:11,color:'var(--purple2)',marginBottom:4}}>✓ {s}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
