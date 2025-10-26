import { useEffect, useState } from "react"
import api from "../../services/api"
import { useNavigate } from "react-router-dom"

function TempoAcabou() {
    const [posicao, setPosicao] = useState(null)
    const [isCampeao, setIsCampeao] = useState(false)
    const [userName, setUserName] = useState("")
    const navigate = useNavigate()

    useEffect(() => {
        async function fetchRanking() {
            const token = localStorage.getItem("token")
            if (!token) {
                navigate("/login")
                return
            }
            const { data } = await api.get("/ranking", {
                headers: { Authorization: `Bearer ${token}` }
            })
            const userId = JSON.parse(atob(token.split('.')[1])).id
            const ranking = data.ranking
            const index = ranking.findIndex(u => u.id === userId)
            setPosicao(index + 1)
            setUserName(ranking[index]?.name || "")
            setIsCampeao(index === 0)
        }
        fetchRanking()
    }, [navigate])

    if (isCampeao) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white">
                <div className="max-w-lg w-full p-8 border border-yellow-400 rounded-lg shadow-lg bg-black text-center">
                    <h2 className="text-3xl font-bold mb-4">🏆 Você é o CAMPEÃO do CTF! 🏆</h2>
                    <p className="text-xl mb-6">
                        Parabéns, {userName}! Você terminou em 1º lugar!
                    </p>
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white">
            <div className="max-w-lg w-full p-8 border border-gray-400 rounded-lg shadow-lg bg-black text-center">
                <h2 className="text-3xl font-bold mb-4">⏰ O tempo acabou!</h2>
                <p className="text-xl mb-6">
                    Sua posição final: <span className="font-bold text-gray-300">{posicao}º lugar</span>
                </p>
            </div>
        </div>
    )
}

export default TempoAcabou