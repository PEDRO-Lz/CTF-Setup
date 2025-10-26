import { useEffect, useState } from "react"
import { getRoleFromToken } from "../../services/authRole"
import { useNavigate } from "react-router-dom"
import UserList from "./Userlist.jsx"
import TimerControl from "./TimerControl.jsx"

function AdminPanel() {
  const [isAdmin, setIsAdmin] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const role = getRoleFromToken()
    if (role !== "ADMIN") {
      navigate("/login")
    } else {
      setIsAdmin(true)
    }
  }, [navigate])

  function handleLogout() {
    localStorage.removeItem("token")
    navigate("/login")
  }

  if (!isAdmin) return null

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <div className="w-full flex justify-end p-6">
        <button
          className="bg-gray-800 text-white px-4 py-2 rounded"
          onClick={handleLogout}
        >
          Sair
        </button>
      </div>
      <div className="flex flex-row items-start justify-center gap-8 flex-1">
        <UserList />
        <TimerControl />
      </div>
    </div>
  )
}

export default AdminPanel