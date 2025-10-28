import { useEffect, useRef } from "react"
import { Link } from "react-router-dom"
import api from "../../services/api"

function Cadastro() {
    const nameRef = useRef()
    const passwordRef = useRef()

    useEffect(() => {
        document.title = "CTF-SARC-2025 | Cadastro"
    }, [])

    async function handleSubmit(event) {
        event.preventDefault()
        try {
            const res = await api.post('/cadastro', {
                name: nameRef.current.value,
                password: passwordRef.current.value
            })
            alert("Usuário cadastrado!")
        } catch (err) {
            if (err.response && err.response.data && err.response.data.message) {
                alert(err.response.data.message)
            } else {
                alert("Erro ao cadastrar usuário")
            }
        }
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-black/60">
            <div className="flex flex-col items-center mb-8">
                <div className="flex flex-row items-center gap-10 mb-2">
                    <img src="/sarc2025-logo.png" alt="SARC 2025" className="w-64 h-32 object-contain" />
                    <img src="/ctism.png" alt="CTISM" className="w-64 h-32 object-contain" />
                </div>
            </div>
            <div className="max-w-md w-full p-8 border border-blue-600 rounded-lg shadow-lg bg-[#181c2f]">
                <h1 className="text-3xl font-bold text-center text-white tracking-wide mb-1">CTF-SARC-2025</h1>
                <h2 className="text-2xl font-bold mb-6 text-center text-white">Cadastro</h2>
                <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
                    <input
                        ref={nameRef}
                        placeholder="Nome"
                        type="name"
                        className="w-full px-3 py-2 border border-blue-600 rounded-md focus:outline-none bg-[#0a0d1a] text-white"
                    />
                    <input
                        ref={passwordRef}
                        placeholder="Senha"
                        type="password"
                        className="w-full px-3 py-2 border border-blue-600 rounded-md focus:outline-none bg-[#0a0d1a] text-white"
                    />
                    <button className="w-full bg-blue-700 text-white py-2 px-4 rounded-md hover:bg-blue-600">
                        Cadastrar-se
                    </button>
                </form>
                <Link to="/login" className="text-blue-500 hover:text-blue-400 mt-4 block text-center">
                    Já tem uma conta? Faça login
                </Link>
                <p className="mt-8 text-xs font-light text-center text-white tracking-wide mb-0">| Grupo GRIPI |</p>
            </div>
        </div>
    )
}

export default Cadastro