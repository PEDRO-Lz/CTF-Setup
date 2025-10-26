import { useLocation, Link } from "react-router-dom"

function AdminSuccess() {
  const location = useLocation()
  const flag = location.state?.flag

  return (
    <div className="flex justify-center items-center min-h-screen bg-black">
      <div className="max-w-lg w-full p-8 border border-green-600 rounded-lg shadow-lg bg-[#111] text-center">
        <h1 className="text-2xl font-bold mb-4 text-green-400">ADMIN</h1>
        {flag ? (
          <div className="mb-4 text-green-400 font-mono text-lg flex flex-col items-center gap-2">
            <span className="font-bold">{flag}</span>
            <Link to="/submit-flag" className="text-blue-400 underline font-bold">VOLTAR</Link>
          </div>
        ) : (
          <>
            <div className="mb-4 text-red-400 font-mono text-lg">
              Quase! Faça loginAdmin para ver a flag.
            </div>
            <Link to="/admin" className="text-blue-400 underline font-bold">AQUI</Link>
          </>
        )}
      </div>
    </div>
  )
}

export default AdminSuccess