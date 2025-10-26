import { useState, useEffect } from "react"
import api from "../../services/api"
import Countdown from "react-countdown"

export default function TimerControl() {
  const [timer, setTimer] = useState({ running: false, endAt: null })
  const [durationMin, setDurationMin] = useState(90)

  useEffect(() => {
    async function fetchTimer() {
      try {
        const { data } = await api.get("/timer")
        setTimer({ running: data.running, endAt: data.endAt })
      } catch (e) {
        setTimer({ running: false, endAt: null })
      }
    }
    fetchTimer()
    const interval = setInterval(fetchTimer, 1000)
    return () => clearInterval(interval)
  }, [])

  async function startTimer() {
    const token = localStorage.getItem("token")
    await api.post(
      "/admin087120/timer/start",
      { durationMs: Number(durationMin) * 60 * 1000 },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    const endAt = new Date(Date.now() + durationMin * 60 * 1000)
    setTimer({ running: true, endAt })
  }

  async function stopTimer() {
    const token = localStorage.getItem("token")
    await api.post(
      "/admin087120/timer/stop",
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    )
    setTimer({ running: false, endAt: null })
  }

  const Completionist = () => <span className="text-green-400">Tempo esgotado!</span>

  return (
    <div className="bg-red-950 rounded-lg p-6 shadow-lg w-80 flex flex-col items-center">
      <h2 className="text-xl font-bold mb-4">Controle do Timer</h2>
      <input
        type="number"
        min={1}
        className="w-28 px-3 py-2 border border-red-600 rounded-md bg-black text-white mb-4"
        value={durationMin}
        onChange={e => setDurationMin(Number(e.target.value))}
        placeholder="minutos"
      />
      <button
        className="bg-red-700 hover:bg-red-600 py-2 px-4 rounded-md mb-2 w-full"
        onClick={startTimer}
      >
        Iniciar Timer
      </button>
      <button
        className="bg-gray-700 hover:bg-gray-600 py-2 px-4 rounded-md w-full"
        onClick={stopTimer}
      >
        Parar Timer
      </button>
      <div className="mt-4 text-center">
        {timer.running && timer.endAt
          ? (
            <Countdown date={timer.endAt} onComplete={stopTimer}>
              <Completionist />
            </Countdown>
          )
          : "Nenhum cronômetro ativo"}
      </div>
    </div>
  )
}