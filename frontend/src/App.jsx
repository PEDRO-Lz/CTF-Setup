import { BrowserRouter, Route, Routes } from "react-router-dom"
import Cadastro from "./pages/Cadastro"
import Login from "./pages/Login"
import ListarUsuarios from "./pages/Lista"
import SubmitFlag from "./pages/submitflag"
import Ranking from "./pages/ranking"
import AdminLogin from "./pages/AdminLogin"
import AdminSuccess from "./pages/AdminLogin/AdminSuccess"
import Parabens from "./pages/submitflag/Parabens"
import TempoAcabou from "./pages/submitflag/TempoAcabou"
import AdminPanel from "./pages/AdmPainel"
import SetupDownloads from "./pages/Setup.jsx"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Cadastro />} />
        <Route path="/login" element={<Login />} />
        <Route path="/protegido" element={<ListarUsuarios />} />
        <Route path="/submit-flag" element={<SubmitFlag />} />
        <Route path="/ranking" element={<Ranking />} />
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/flag" element={<AdminSuccess />} />
        <Route path="/parabens" element={<Parabens />} />
        <Route path="/tempo-acabou" element={<TempoAcabou />} />
        <Route path="/admin-panel" element={<AdminPanel />} />
        <Route path="/setup" element={<SetupDownloads />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App