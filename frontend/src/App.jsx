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
import NotFound from "./pages/NotFound"

function App() {
  return (
    <>
      <div className="fixed inset-0 -z-10">
        <img
          src="/ctism-bg.png"
          alt="Fundo CTISM"
          className="w-full h-full object-cover object-center opacity-60"
          style={{ filter: "blur(1px)" }}
        />
      </div>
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
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App