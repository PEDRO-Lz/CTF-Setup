import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import api from "../../services/api"
import Countdown from "react-countdown"
import { getRoleFromToken } from "../../services/authRole"
import { useNavigate } from "react-router-dom"

function Ranking() {
    const [ranking, setRanking] = useState([])
    const [timer, setTimer] = useState({ running: false, endAt: null })
    const [role, setRole] = useState(null)
    const [durationMin, setDurationMin] = useState(60)
    const navigate = useNavigate()

    useEffect(() => {
        document.title = "CTF-SARC-2025 | Ranking"
        const userRole = getRoleFromToken()
        setRole(userRole)
        if (userRole !== "ADMIN") {
            navigate("/submit-flag")
        }
    }, [navigate])

    useEffect(() => {
        async function loadRanking() {
            try {
                const { data } = await api.get("/ranking")
                const onlyUsers = data.ranking.filter(u => u.role === "USER") //Lista apenas Users
                setRanking(onlyUsers)
            } catch (error) {
                console.error("Erro ao carregar o ranking", error)
            }
        }
        loadRanking()
        const interval = setInterval(loadRanking, 500)
        return () => clearInterval(interval)
    }, [])

    async function fetchTimer() {
        try {
            const { data } = await api.get("/timer")
            setTimer({ running: data.running, endAt: data.endAt })
        } catch (e) {
            console.error("Erro ao obter timer", e)
        }
    }

    useEffect(() => {
        fetchTimer()
        const id = setInterval(fetchTimer, 500)
        return () => clearInterval(id)
    }, [])

    async function startTimer() {
        try {
            const token = localStorage.getItem("token")
            await api.post(
                "/admin087120/timer/start",
                { durationMs: Number(durationMin) * 60 * 1000 },
                { headers: { Authorization: `Bearer ${token}` } }
            )
            fetchTimer()
        } catch (e) {
            console.error("Erro ao iniciar timer", e)
        }
    }

    async function stopTimer() {
        try {
            const token = localStorage.getItem("token")
            await api.post(
                "/admin087120/timer/stop",
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            )
            fetchTimer()
        } catch (e) {
            console.error("Erro ao parar timer", e)
        }
    }

    const Completionist = () => <span className="text-green-400">Tempo esgotado!</span>

    if (role !== "ADMIN") return null

    return (
        <div className="min-h-screen flex flex-col items-center pt-16 bg-black/60">
            <div className="flex flex-col items-center mb-8">
                <div className="flex flex-row items-center gap-10 mb-2">
                    <img src="/sarc2025-logo.png" alt="SARC 2025" className="w-64 h-32 object-contain" />
                    <img src="/ctism.png" alt="CTISM" className="w-64 h-32 object-contain" />
                </div>
            </div>
            <div className="max-w-2xl w-full p-8 border border-blue-600 rounded-lg shadow-lg bg-[#181c2f]">
                <h1 className="text-3xl font-bold text-center text-white tracking-wide mb-1">CTF-SARC-2025</h1>
                <h2 className="text-2xl font-bold mb-2 text-center text-white">Ranking</h2>
                {/* Cronômetro */}
                <div className="mb-6 text-center text-white">
                    <span className="mr-2 text-sm text-gray-300">Cronômetro:</span>
                    {timer.running && timer.endAt ? (
                        <Countdown date={timer.endAt} onComplete={fetchTimer}>
                            <span className="text-green-400">Tempo esgotado!</span>
                        </Countdown>
                    ) : (
                        <span className="text-gray-400">Nenhum cronômetro ativo</span>
                    )}
                </div>
                <ul className="flex flex-col gap-4">
                    <AnimatePresence>
                        {ranking.map((user, index) => (
                            <motion.li
                                key={user.id}
                                layoutId={user.id}
                                layout
                                transition={{ type: "spring", stiffness: 150, damping: 15 }}
                                className="bg-blue-900 p-4 rounded-md text-white shadow-md"
                            >
                                <p className="flex justify-between items-center w-full font-semibold">
                                    <span className="mx-auto text-center">
                                        {index + 1}º {user.name}
                                    </span>
                                    <span className="text-gray-300 ml-4 whitespace-nowrap">{user.score} Pontos</span>
                                </p>
                            </motion.li>
                        ))}
                    </AnimatePresence>
                </ul>
                <p className="mt-8 text-xs font-light text-center text-white tracking-wide mb-0">| Grupo GRIPI |</p>
            </div>
        </div>
    )
}

export default Ranking