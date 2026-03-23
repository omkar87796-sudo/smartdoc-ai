import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Upload from './pages/Upload'
import MLPredict from './pages/MLPredict'
import DeepLearning from './pages/DeepLearning'
import Forecasting from './pages/Forecasting'
import RagChat from './pages/RagChat'
import ExportPage from './pages/ExportPage'
import './index.css'

export default function App() {
  return (
    <BrowserRouter>
      <div style={{display:'flex',height:'100vh',overflow:'hidden'}}>
        <Sidebar/>
        <div style={{flex:1,overflow:'hidden',display:'flex',flexDirection:'column'}}>
          <Routes>
            <Route path="/" element={<Dashboard/>}/>
            <Route path="/upload" element={<Upload/>}/>
            <Route path="/ml" element={<MLPredict/>}/>
            <Route path="/deep" element={<DeepLearning/>}/>
            <Route path="/forecast" element={<Forecasting/>}/>
            <Route path="/rag" element={<RagChat/>}/>
            <Route path="/export" element={<ExportPage/>}/>
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  )
}
