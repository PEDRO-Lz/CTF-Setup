import { useEffect, useState, useRef } from "react"
import api from "../../services/api"
import Countdown from "react-countdown"
import { useNavigate } from "react-router-dom"

function SubmitFlag() {
    const [flags, setFlags] = useState([])
    const [submittedFlags, setSubmittedFlags] = useState({})
    const [flagStatus, setFlagStatus] = useState({})
    const [flagMessages, setFlagMessages] = useState({})
    const [messageCookie, setMessageCookie] = useState("")
    const [cookieStatus, setCookieStatus] = useState("idle")
    const flagRefs = useRef({})
    const [timer, setTimer] = useState({ running: false, endAt: null })
    const [tempoEsgotado, setTempoEsgotado] = useState(false)
    const navigate = useNavigate()
    const bloqueado = tempoEsgotado || !timer.running

    const token = localStorage.getItem("token")
    if (!token) {
        window.location.href = "/login"
        return null
    }

    function handleLogout() {
        localStorage.removeItem("token")
    }

    function isAdmin() {
        try {
            const tokenData = JSON.parse(atob(token.split('.')[1]))
            return tokenData.role === 'ADMIN'
        } catch {
            return false
        }
    }

    async function fetchMinhasFlags() {
        try {
            const { data: minhasFlags } = await api.get("/minhas-flags", {
                headers: { Authorization: `Bearer ${token}` }
            })
            const submitted = {}
            for (const flag of minhasFlags.flags) {
                submitted[flag.id] = flag.value
            }
            setSubmittedFlags(submitted)
        } catch (err) { }
    }

    useEffect(() => {
        document.title = "CTF-SARC-2025 | SF"
        async function fetchFlagsAndSubmits() {
            try {
                const { data: flagsData } = await api.get("/flags", {
                    headers: { Authorization: `Bearer ${token}` }
                })
                setFlags(flagsData)
                await fetchMinhasFlags()
            } catch (err) { }
        }
        fetchFlagsAndSubmits()
    }, [token])

    useEffect(() => {
        async function fetchTimerAndCheck() {
            try {
                const { data } = await api.get("/timer")
                setTimer({ running: data.running, endAt: data.endAt })
                if (data.running && data.endAt && Date.now() >= data.endAt) {
                    setTempoEsgotado(true)
                }
            } catch { }
        }
        fetchTimerAndCheck()
        const id = setInterval(fetchTimerAndCheck, 5000)
        return () => clearInterval(id)
    }, [])

    useEffect(() => {
        if (tempoEsgotado) {
            window.location.href = "/tempo-acabou"
        }
    }, [tempoEsgotado])

    async function handleSubmit(event, flagName, flagId) {
        event.preventDefault()
        if (bloqueado) return
        if (!token) return
        const flagValue = flagRefs.current[flagName]?.value
        if (!flagValue) return
        try {
            const { data } = await api.post(
                "/submit-flag",
                { flag: flagValue, flagName },
                { headers: { Authorization: `Bearer ${token}` } }
            )
            const msg = data.message?.toLowerCase() || ""
            if (
                msg.includes('correta') ||
                msg.includes('parabéns') ||
                msg.includes('sucesso') ||
                data.success
            ) {
                setFlagStatus((prev) => ({ ...prev, [flagName]: "success" }))
                setFlagMessages((prev) => ({ ...prev, [flagName]: "✔️ Flag Correta!" }))
                const { data: minhasFlags } = await api.get("/minhas-flags", {
                    headers: { Authorization: `Bearer ${token}` }
                })
                const submitted = {}
                for (const flag of minhasFlags.flags) {
                    submitted[flag.id] = flag.value
                }
                setSubmittedFlags(submitted)
                if (minhasFlags.enviadas === minhasFlags.total) {
                    window.location.href = "/parabens"
                }
            }
        } catch (err) {
            let backendMsg = ""
            if (err.response && err.response.data && err.response.data.message) {
                backendMsg = err.response.data.message.toLowerCase()
            }
            if (backendMsg.includes('incorreta') || backendMsg.includes('errada')) {
                setFlagStatus((prev) => ({ ...prev, [flagName]: "error" }))
                setFlagMessages((prev) => ({ ...prev, [flagName]: "❌ Flag Errada!" }))
            }
            setTimeout(() => {
                setFlagStatus((prev) => ({ ...prev, [flagName]: "idle" }))
                setFlagMessages((prev) => ({ ...prev, [flagName]: "" }))
            }, 2000)
        }
    }

    async function handleGetCookieFlag() {
        try {
            const res = await api.get(
                atob("L2Nvb2tpZS1mbGFn"),
                {
                    withCredentials: true,
                    headers: { Authorization: `Bearer ${token}` }
                }
            )
            const flagValue = res.data.flag || res.data || "valor_da_flag"
            document.cookie = `flag=${flagValue}; path=/; SameSite=None; Secure`
            setMessageCookie("Pegou a flag!")
            setCookieStatus("success")
            setTimeout(() => {
                setMessageCookie("")
                setCookieStatus("idle")
            }, 2000)
        } catch (err) {
            setMessageCookie("Erro ao pegar a flag!")
            setCookieStatus("error")
            setTimeout(() => {
                setMessageCookie("")
                setCookieStatus("idle")
            }, 2000)
        }
    }

    const Completionist = () => <span className="text-green-400">Tempo esgotado!</span>

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-black/60">
            <div className="flex flex-col items-center mb-8">
                <div className="flex flex-row items-center gap-10 mb-2">
                    <img src="/sarc2025-logo.png" alt="SARC 2025" className="w-64 h-32 object-contain" />
                    <img src="/ctism.png" alt="CTISM" className="w-64 h-32 object-contain" />
                </div>
            </div>
            <div className="absolute top-4 right-4 flex gap-2">
                {isAdmin() && (
                    <button
                        className="bg-blue-800 text-white px-4 py-2 rounded"
                        onClick={() => navigate('/admin-panel')}
                    >
                        Painel Admin
                    </button>
                )}
                <button
                    className="bg-gray-800 text-white px-4 py-2 rounded"
                    onClick={handleLogout}
                >
                    Sair
                </button>
            </div>
            <div className="max-w-md w-full p-8 border border-blue-600 rounded-lg shadow-lg bg-[#181c2f] relative">
                <h1 className="text-3xl font-bold text-center text-white tracking-wide mb-1">CTF-SARC-2025</h1>
                <h2 className="text-2xl font-bold mb-6 text-center text-white">Enviar Flag</h2>
                {/* Cronômetro */}
                <div className="mb-4 text-center text-white">
                    <span className="mr-2 text-sm text-gray-300">Tempo:</span>
                    {timer.running && timer.endAt ? (
                        <Countdown date={timer.endAt} onComplete={() => setTempoEsgotado(true)}>
                            <Completionist />
                        </Countdown>
                    ) : (
                        <span className="text-gray-400">Nenhum cronômetro ativo</span>
                    )}
                </div>
                {flags.map((flag) => {
                    const submittedValue = submittedFlags[flag.id]
                    const status = flagStatus[flag.name] || "idle"
                    const btnMsg = flagMessages[flag.name] || "Enviar Flag"
                    const inputClass =
                        submittedValue
                            ? "w-full px-3 py-2 border rounded-md focus:outline-none text-white transition-all duration-300 bg-green-800 border-green-500"
                            : bloqueado
                                ? "w-full px-3 py-2 border rounded-md focus:outline-none text-white transition-all duration-300 bg-gray-700 border-gray-500"
                                : status === "error"
                                    ? "w-full px-3 py-2 border rounded-md focus:outline-none text-white transition-all duration-300 bg-gray-600 border-blue-500"
                                    : "w-full px-3 py-2 border rounded-md focus:outline-none text-white transition-all duration-300 bg-[#000000] border-blue-600"
                    const buttonClass =
                        submittedValue
                            ? "w-full py-2 px-4 rounded-md font-semibold transition-all duration-300 bg-green-700 hover:bg-green-600 text-white"
                            : bloqueado
                                ? "w-full py-2 px-4 rounded-md font-semibold transition-all duration-300 bg-gray-700 text-gray-300"
                                : status === "error"
                                    ? "w-full py-2 px-4 rounded-md font-semibold transition-all duration-300 bg-red-700 hover:bg-red-600 text-white"
                                    : "w-full py-2 px-4 rounded-md font-semibold transition-all duration-300 bg-blue-700 hover:bg-blue-600 text-white"
                    return (
                        <form
                            key={flag.id}
                            className="flex flex-col gap-2 mb-10"
                            onSubmit={(e) => handleSubmit(e, flag.name, flag.id)}
                        >
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-sm font-medium text-gray-200">{flag.pergunta}</span>
                                {flag.dica && (
                                    <span className="relative group -mt-1 ml-1 cursor-pointer select-none align-middle">
                                        <img
                                            src="/dica3.png"
                                            alt="Dica"
                                            className="w-5 h-5 bg-gray-700 rounded-full"
                                            tabIndex={0}
                                            aria-label="Mostrar dica"
                                        />
                                        <span className="absolute left-1/2 -translate-x-1/2 mt-2 z-10 rounded bg-gray-900 text-white text-xs px-3 py-2 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 pointer-events-none transition-opacity duration-200 shadow-lg border border-gray-400 flex items-center justify-center text-center whitespace-pre-line min-w-max">
                                            {flag.dica}
                                        </span>
                                    </span>
                                )}
                            </div>
                            <input
                                ref={(el) => (flagRefs.current[flag.name] = el)}
                                placeholder={`Digite a flag de ${flag.name}`}
                                type="text"
                                className={inputClass}
                                defaultValue={submittedValue ? submittedValue : ""}
                                disabled={!!submittedValue || bloqueado}
                            />
                            {flag.name === "flag7" && (
                                <button
                                    className={
                                        cookieStatus === "success"
                                            ? "w-full py-2 px-4 rounded-md font-semibold transition-all duration-300 bg-green-700 text-white"
                                            : cookieStatus === "error"
                                                ? "w-full py-2 px-4 rounded-md font-semibold transition-all duration-300 bg-red-700 text-white"
                                                : "w-full py-2 px-4 rounded-md font-semibold transition-all duration-300 bg-yellow-500 hover:bg-yellow-600 text-black"
                                    }
                                    type="button"
                                    onClick={handleGetCookieFlag}
                                    disabled={bloqueado}
                                >
                                    {messageCookie ? messageCookie : "Pegar uma flag grátis"}
                                </button>
                            )}
                            <button
                                className={buttonClass}
                                type="submit"
                                disabled={!!submittedValue || bloqueado}
                            >
                                {btnMsg}
                            </button>
                        </form>
                    )
                })}
            </div>
        </div>
    )
}

export default SubmitFlag