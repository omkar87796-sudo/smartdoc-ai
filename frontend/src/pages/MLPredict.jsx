import { useState, useEffect } from 'react'
import { Brain, Play, BarChart2 } from 'lucide-react'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts'
import api from '../api/axios'

export default function MLPredict() {
  const [model, setModel] = useState('Random Forest')
  const [task, setTask] = useState('classification')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [files, setFiles] = useState([])
  const [fileId, setFileId] = useState('')
  const [testSize, setTestSize] = useState(20)
  const [models, setModels] = useState({classification:['Random Forest','Logistic Regression','SVM','Decision Tree','Gradient Boosting'],regression:['Random Forest','Linear Regression','Decision Tree'],clustering:['KMeans','DBSCAN']})

  useEffect(()=>{
    api.get('/upload/list').then(r=>setFiles(r.data)).catch(()=>{})
    api.get('/ml/models').then(r=>setModels(r.data)).catch(()=>{})
  },[])

  const run = async () => {
    setLoading(true); setError(null); setResult(null)
    try {
      const {data} = await api.post('/ml/predict',{file_id:fileId||null,model,task,test_size:testSize/100,n_clusters:3})
      setResult(data)
    } catch(e) { setError(e.response?.data?.detail||'Model error') }
    setLoading(false)
  }

  const radarData = result?.metrics ? Object.entries(result.metrics).map(([k,v])=>({metric:k,value:parseFloat(v)})) : []

  return (
    <div style={{padding:'28px 32px',overflowY:'auto',height:'100%'}}>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:4}}>
        <Brain size={20} color="var(--green)"/>
        <h1 style={{fontSize:22,fontWeight:600}}>ML Prediction</h1>
      </div>
      <p style={{color:'var(--text2)',marginBottom:22,fontSize:13}}>Real scikit-learn models — upload a CSV or use sample data.</p>

      <div style={{display:'grid',gridTemplateColumns:'290px 1fr',gap:22}}>
        <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',padding:20}}>
          <div style={{fontWeight:500,marginBottom:16}}>Configure model</div>
          <div style={{marginBottom:14}}>
            <label style={{fontSize:12,color:'var(--text2)',display:'block',marginBottom:8}}>Task type</label>
            <div style={{display:'flex',gap:6}}>
              {['classification','regression','clustering'].map(t=>(
                <button key={t} onClick={()=>{setTask(t);setModel(models[t]?.[0]||'')}} style={{fontSize:11,padding:'5px 10px',borderRadius:8,cursor:'pointer',background:task===t?'var(--purple)':'var(--bg3)',color:task===t?'#fff':'var(--text2)',border:'1px solid '+(task===t?'var(--purple)':'var(--border)')}}>{t}</button>
              ))}
            </div>
          </div>
          <div style={{marginBottom:14}}>
            <label style={{fontSize:12,color:'var(--text2)',display:'block',marginBottom:8}}>Algorithm</label>
            <select value={model} onChange={e=>setModel(e.target.value)} style={{width:'100%',padding:'8px 10px',background:'var(--bg3)',border:'1px solid var(--border)',borderRadius:8,color:'var(--text)',fontSize:13}}>
              {(models[task]||[]).map(m=><option key={m}>{m}</option>)}
            </select>
          </div>
          <div style={{marginBottom:14}}>
            <label style={{fontSize:12,color:'var(--text2)',display:'block',marginBottom:8}}>Dataset</label>
            <select value={fileId} onChange={e=>setFileId(e.target.value)} style={{width:'100%',padding:'8px 10px',background:'var(--bg3)',border:'1px solid var(--border)',borderRadius:8,color:'var(--text)',fontSize:13}}>
              <option value="">Use sample data (demo)</option>
              {files.filter(f=>['CSV','Excel'].includes(f.type)).map(f=><option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          </div>
          {task!=='clustering'&&(
            <div style={{marginBottom:18}}>
              <label style={{fontSize:12,color:'var(--text2)',display:'block',marginBottom:8}}>Test split: <span style={{color:'var(--purple)',fontFamily:'var(--mono)'}}>{testSize}%</span></label>
              <input type="range" min={10} max={40} value={testSize} onChange={e=>setTestSize(+e.target.value)} style={{width:'100%'}}/>
            </div>
          )}
          <button onClick={run} disabled={loading} style={{width:'100%',padding:10,background:'var(--purple)',color:'#fff',border:'none',borderRadius:10,fontSize:14,fontWeight:500,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',gap:8,opacity:loading?0.7:1}}>
            <Play size={14}/>{loading?'Training…':'Run Model'}
          </button>
          {error&&<div style={{marginTop:10,padding:10,background:'var(--red)18',border:'1px solid var(--red)',borderRadius:8,fontSize:12,color:'var(--red)'}}>{error}</div>}
          <div style={{marginTop:16,padding:12,background:'var(--bg3)',borderRadius:8}}>
            <div style={{fontSize:11,color:'var(--text3)',marginBottom:8}}>Skills proved</div>
            {['scikit-learn','Supervised ML','Unsupervised ML','Feature engineering','pandas / numpy'].map(s=>(
              <div key={s} style={{fontSize:11,color:'var(--green)',marginBottom:4}}>✓ {s}</div>
            ))}
          </div>
        </div>

        <div>
          {!result&&!loading&&(
            <div style={{background:'var(--bg2)',border:'1px dashed var(--border2)',borderRadius:'var(--r2)',padding:40,textAlign:'center'}}>
              <BarChart2 size={36} color="var(--text3)" style={{margin:'0 auto 12px'}}/>
              <div style={{color:'var(--text2)',fontSize:14}}>Configure and run a model to see real results</div>
              <div style={{color:'var(--text3)',fontSize:12,marginTop:6}}>Upload a CSV or use sample data</div>
            </div>
          )}
          {loading&&(
            <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',padding:40,textAlign:'center'}}>
              <div style={{fontSize:14,color:'var(--text2)',marginBottom:16}}>Training {model}…</div>
              <div style={{height:4,background:'var(--bg3)',borderRadius:4,overflow:'hidden'}}>
                <div style={{height:'100%',background:'var(--purple)',borderRadius:4,animation:'progress 2s ease forwards'}}/>
              </div>
              <style>{`@keyframes progress{from{width:0}to{width:100%}}`}</style>
            </div>
          )}
          {result&&(
            <div style={{display:'flex',flexDirection:'column',gap:14}}>
              {result.prediction&&(
                <div style={{background:'var(--bg2)',border:'1px solid var(--green)',borderRadius:'var(--r2)',padding:'18px 22px',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                  <div>
                    <div style={{fontSize:11,color:'var(--text2)',marginBottom:4}}>Prediction result</div>
                    <div style={{fontSize:18,fontWeight:600}}>{result.prediction}</div>
                    <div style={{fontSize:11,color:'var(--text3)',marginTop:4}}>Trained on {result.train_size} · Tested on {result.test_size} samples</div>
                  </div>
                  <div style={{textAlign:'right'}}>
                    <div style={{fontSize:11,color:'var(--text2)',marginBottom:4}}>Confidence</div>
                    <div style={{fontSize:28,fontWeight:600,color:'var(--green)'}}>{result.confidence}%</div>
                  </div>
                </div>
              )}
              {result.n_clusters&&(
                <div style={{background:'var(--bg2)',border:'1px solid var(--green)',borderRadius:'var(--r2)',padding:'18px 22px'}}>
                  <div style={{fontWeight:500,marginBottom:12}}>{result.n_clusters} clusters found</div>
                  <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
                    {Object.entries(result.cluster_sizes||{}).map(([k,v])=>(
                      <div key={k} style={{padding:'10px 14px',background:'var(--bg3)',borderRadius:10,border:'1px solid var(--border)'}}>
                        <div style={{fontSize:11,color:'var(--text2)'}}>{k}</div>
                        <div style={{fontSize:22,fontWeight:600,color:'var(--green)'}}>{v}</div>
                        <div style={{fontSize:10,color:'var(--text3)'}}>samples</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
                {result.metrics&&(
                  <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',padding:'18px 20px'}}>
                    <div style={{fontWeight:500,marginBottom:12}}>Performance metrics</div>
                    {Object.entries(result.metrics).map(([k,v])=>(
                      <div key={k} style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:9}}>
                        <span style={{fontSize:12,color:'var(--text2)'}}>{k}</span>
                        <div style={{display:'flex',alignItems:'center',gap:8}}>
                          <div style={{width:70,height:4,background:'var(--bg3)',borderRadius:2}}>
                            <div style={{width:parseFloat(v)+'%',height:'100%',background:'var(--purple)',borderRadius:2}}/>
                          </div>
                          <span style={{fontSize:12,fontFamily:'var(--mono)',minWidth:44,textAlign:'right'}}>{v}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {radarData.length>0&&(
                  <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',padding:'18px 20px'}}>
                    <div style={{fontWeight:500,marginBottom:4}}>Radar chart</div>
                    <ResponsiveContainer width="100%" height={175}>
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="var(--border)"/>
                        <PolarAngleAxis dataKey="metric" tick={{fill:'var(--text3)',fontSize:10}}/>
                        <Radar dataKey="value" stroke="var(--purple)" fill="var(--purple)" fillOpacity={0.2}/>
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
              {result.feature_importance&&Object.keys(result.feature_importance).length>0&&(
                <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:'var(--r2)',padding:'18px 22px'}}>
                  <div style={{fontWeight:500,marginBottom:12}}>Feature importance</div>
                  {Object.entries(result.feature_importance).map(([k,v])=>(
                    <div key={k} style={{display:'flex',alignItems:'center',gap:12,marginBottom:8}}>
                      <span style={{fontSize:12,color:'var(--text2)',width:130,flexShrink:0}}>{k}</span>
                      <div style={{flex:1,height:6,background:'var(--bg3)',borderRadius:3}}>
                        <div style={{width:(v*100)+'%',height:'100%',background:'var(--green)',borderRadius:3}}/>
                      </div>
                      <span style={{fontSize:12,fontFamily:'var(--mono)',minWidth:36}}>{(v*100).toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
