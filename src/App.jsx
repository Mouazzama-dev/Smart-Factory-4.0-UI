import { useState } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Admin from "./pages/Admin";

function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("register"); // 👈 NEW

  return (
    <div className="bg-black min-h-screen text-green-400">

      {/* NAVBAR */}
      <div className="flex justify-between items-center px-6 py-4 border-b border-green-800">
        
        <h1 className="text-lg font-bold">Smart Factory</h1>

        {/* NAV LINKS */}
        {user && (
          <div className="flex gap-6 items-center">
            
            <button onClick={() => setPage("register")}>
              Register
            </button>

            <button onClick={() => setPage("admin")}>
              Admin
            </button>

            <div className="bg-green-900 px-3 py-1 rounded text-sm">
              {user.slice(0,6)}...{user.slice(-4)}
            </div>
          </div>
        )}
      </div>

      {/* ROUTING */}
      {!user ? (
        <Login setUser={setUser} />
      ) : page === "register" ? (
        <Register user={user} />
      ) : (
        <Admin user={user} />
      )}

    </div>
  );
}

export default App;