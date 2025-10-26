import { useEffect, useState } from "react"
import api from "../../services/api"

export default function UserList() {
  const [users, setUsers] = useState([])

  useEffect(() => {
    async function fetchUsers() {
      const token = localStorage.getItem("token")
      try {
        const res = await api.get("/admin087120/usuarios", {
          headers: { Authorization: `Bearer ${token}` }
        })
        setUsers(res.data)
      } catch (err) {
        setUsers([])
      }
    }
    fetchUsers()
  }, [])

  async function handleRemove(id, name) {
    const confirm = window.confirm(`Tem certeza que deseja remover o usuário "${name}"?`)
    if (!confirm) return
    const token = localStorage.getItem("token")
    await api.delete(`/admin087120/deletar-usuario/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    setUsers(users.filter(u => u.id !== id))
  }

  function handleEdit(user) {
    const newName = prompt("Novo nome para " + user.name, user.name)
    if (newName && newName !== user.name) {
      const token = localStorage.getItem("token")
      api.put(`/admin087120/editar-usuario/${user.id}`, { name: newName }, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(() => {
        setUsers(users.map(u => u.id === user.id ? { ...u, name: newName } : u))
      })
    }
  }

  function handleChangePassword(user) {
    const newPassword = prompt("Nova senha para " + user.name)
    if (newPassword && newPassword.length >= 4) {
      const token = localStorage.getItem("token")
      api.put(`/admin087120/editar-usuario/${user.id}`, { password: newPassword }, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(() => {
        alert("Senha alterada com sucesso!")
      })
    } else if (newPassword) {
      alert("A senha deve ter pelo menos 4 caracteres.")
    }
  }

  return (
    <div
      className="bg-red-950 rounded-lg p-4 shadow-lg"
      style={{
        width: "420px",
        height: "700px",
        overflowY: "auto",
        border: "2px solid #991b1b"
      }}
    >
      <h2 className="text-xl font-bold mb-3 text-center">Usuários</h2>
      <ul className="flex flex-col gap-3">
        {users.map(user => (
          <li
            key={user.id}
            className="bg-red-900 p-3 rounded flex justify-between items-center"
          >
            <div className="flex flex-col">
              <span className="font-bold">{user.name}</span>
              <span className="text-sm text-gray-200">{user.email}</span>
              <span className="text-sm">Pontos: {user.score}</span>
              <span className="text-sm">Role: {user.role}</span>
            </div>
            <div className="flex flex-col gap-2 ml-4">
              <button
                className="bg-yellow-600 px-2 py-1 rounded text-black font-bold"
                onClick={() => handleEdit(user)}
              >
                Editar
              </button>
              <button
                className="bg-blue-700 px-2 py-1 rounded text-white font-bold"
                onClick={() => handleChangePassword(user)}
              >
                Mudar Senha
              </button>
              <button
                className="bg-red-700 px-2 py-1 rounded text-white font-bold"
                onClick={() => handleRemove(user.id, user.name)}
              >
                Remover
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}