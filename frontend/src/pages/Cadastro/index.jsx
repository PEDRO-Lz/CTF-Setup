import { useEffect, useRef } from "react"
import { Link } from "react-router-dom"
import api from "../../services/api"

function Cadastro() {
    const nameRef = useRef()
    const emailRef = useRef()
    const passwordRef = useRef()

    useEffect(() => {
        document.title = "Cadastro"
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
        <div className="flex justify-center items-center min-h-screen bg-[#000000]">
            <div className="max-w-md w-full p-8 border border-red-600 rounded-lg shadow-lg bg-[#000000]">
                <h2 className="text-2xl font-bold mb-6 text-center text-white">Cadastro</h2>
                <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
                    <input
                        ref={nameRef}
                        placeholder="Nick"
                        type="name"
                        className="w-full px-3 py-2 border border-red-600 rounded-md focus:outline-none bg-[#000000] text-white"
                    />
                    <input
                        ref={passwordRef}
                        placeholder="Senha"
                        type="password"
                        className="w-full px-3 py-2 border border-red-600 rounded-md focus:outline-none bg-[#000000] text-white"
                    />
                    <button className="w-full bg-red-700 text-white py-2 px-4 rounded-md hover:bg-red-600">
                        Cadastrar-se
                    </button>
                </form>
                <Link to="/login" className="text-red-500 hover:text-red-400 mt-4 block text-center">
                    Já tem uma conta? Faça login
                </Link>
            </div>
        </div>
    )
}

export default Cadastro
