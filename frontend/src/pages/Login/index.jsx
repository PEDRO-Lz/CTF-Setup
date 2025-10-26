import { useRef, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import api from "../../services/api"

function Login() {
    const nameRef = useRef()
    const passwordRef = useRef()
    const navigate = useNavigate()

    useEffect(() => {
        document.title = "Login"
    }, [])

    async function handleSubmit(event) {
        event.preventDefault()

        try {
            const { data: token } = await api.post('/login', {
                name: nameRef.current.value,
                password: passwordRef.current.value
            })

            localStorage.setItem('token', token)
            navigate('/submit-flag')
        } catch (err) {
            alert("Senha ou Usuário inválido")
        }
    }

    return (
        <div className="flex justify-center items-center min-h-screen bg-[#000000]">
            <div className="max-w-md w-full p-8 border border-red-600 rounded-lg shadow-lg bg-[#000000]">
                <h2 className="text-2xl font-bold mb-6 text-center text-white">Login</h2>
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
                        Login
                    </button>
                </form>
                <Link to="/" className="text-red-500 hover:text-red-400 mt-4 block text-center">
                    Não tem uma conta? Cadastre-se
                </Link>
            </div>
        </div>
    )
}

export default Login
