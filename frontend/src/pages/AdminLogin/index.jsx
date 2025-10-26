import { useState } from "react"
import { useNavigate } from "react-router-dom"
import api from "../../services/api"

function AdminLogin() {
  const [senha, setSenha] = useState("")
  const [erro, setErro] = useState("")
  const navigate = useNavigate()

  async function onSubmit(e) {
    e.preventDefault()
    setErro("")
    try {
    const res = await api.get(`/admin?senha=${encodeURIComponent(senha)}`)
      const j = await res.data
      if (j && j.message === "SUCESSO") {
        navigate("/flag", { state: { flag: j.flag } })
        return
      }
      setErro("Senha incorreta")
    } catch (err) {
      setErro("Erro de conexão", err)
    }
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-black">
      <form
        onSubmit={onSubmit}
        className="max-w-md w-full p-8 border border-blue-600 rounded-lg shadow-lg bg-[#111] text-white"
      >
        <h2 className="text-2xl font-bold mb-6 text-center">Login Admin</h2>
        <div className="text-sm text-yellow-400 bg-yellow-900/20 p-3 rounded mb-4 text-center border border-yellow-700">
          Dica: força bruta.
        </div>
        <label className="block text-sm font-medium mb-1 text-gray-300">Usuário</label>
        <input
          className="w-full mb-4 px-3 py-2 border border-gray-700 rounded bg-gray-900 text-white"
        />
        <label className="block text-sm font-medium mb-1 text-gray-300">Senha</label>
        <input
          name="senha"
          value={senha}
          onChange={e => setSenha(e.target.value)}
          className="w-full mb-4 px-3 py-2 border border-gray-700 rounded bg-gray-900 text-white"
        />
        {erro && <div className="text-sm text-red-400 mb-3 text-center">{erro}</div>}
        <button
          type="submit"
          className="w-full py-2 rounded bg-blue-600 hover:bg-blue-700 text-white font-semibold transition"
        >
          Entrar
        </button>
      </form>
    </div>
  )
}

export default AdminLogin