import { Route, Routes } from 'react-router-dom'
import Shell from './Shell'
import About from './pages/About'
import Checklist from './pages/Checklist'
import Home from './pages/Home'
import Start from './pages/Start'

export default function App() {
  return (
    <Routes>
      <Route element={<Shell />}>
        <Route path="/" element={<Home />} />
        <Route path="/comecar" element={<Start />} />
        <Route path="/checklist" element={<Checklist />} />
        <Route path="/sobre" element={<About />} />
      </Route>
    </Routes>
  )
}
