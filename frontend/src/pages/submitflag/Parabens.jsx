import { useEffect, useState } from "react"
import api from "../../services/api"
import { useNavigate } from "react-router-dom"

function Parabens() {
    const [posicao, setPosicao] = useState(null)
    const [isCampeao, setIsCampeao] = useState(false)
    const [userName, setUserName] = useState("")
    const [completed, setCompleted] = useState(false)
    const navigate = useNavigate()

    useEffect(() => {
        async function checkCompletion() {
            const token = localStorage.getItem("token")
            if (!token) {
                navigate("/login")
                return
            }

            const { data: minhasFlags } = await api.get("/minhas-flags", {
                headers: { Authorization: `Bearer ${token}` }
            })

            if (minhasFlags.enviadas === minhasFlags.total) {
                setCompleted(true)
                const { data } = await api.get("/ranking", {
                    headers: { Authorization: `Bearer ${token}` }
                })
                const userId = JSON.parse(atob(token.split('.')[1])).id
                const ranking = data.ranking
                const index = ranking.findIndex(u => u.id === userId)
                setPosicao(index + 1)
                setUserName(ranking[index]?.name || "")
                setIsCampeao(index === 0)
                setCompleted(true)
            } else {
                navigate("/submit-flag")
            }
        }
        checkCompletion()
    }, [navigate])

    if (!completed) { return null }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white">
            <div className="max-w-lg w-full p-8 border border-green-600 rounded-lg shadow-lg bg-black text-center">
                <h2 className="text-3xl font-bold mb-4">Parabéns, {userName}!</h2>
                <p className="text-xl mb-6">
                    Você completou todas as flags!
                </p>
                <p className="text-lg mb-4">
                    Sua posição final: <span className="font-bold text-green-400">{posicao}º lugar</span>
                </p>
                {isCampeao ? (
                    <div className="mt-6 text-2xl font-bold text-yellow-400 animate-bounce">
                        🏆Você é o CAMPEÃO do CTF!🏆
                    </div>
                ) : (
                    <div className="mt-6 text-lg text-gray-300">
                        Continue treinando para chegar ao topo!
                    </div>
                )}
            </div>
        </div>
    )
}

export default Parabens