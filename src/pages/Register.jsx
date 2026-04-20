import { useEffect, useState } from "react";
import API from "../services/api";

function Register() {
  const [alias, setAlias] = useState("");
  const [type, setType] = useState("operator");

  // ✅ separate states
  const [operators, setOperators] = useState([]);
  const [machines, setMachines] = useState([]);
  const [pending, setPending] = useState([]);

  // 🔄 Fetch
  const fetchData = async () => {
    try {
      const res = await API.get("/identity/all");

      setOperators(res.data.operators || []);
      setMachines(res.data.machines || []);
      setPending(res.data.pending || []);

    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ➕ Register
  const submit = async () => {
    if (!alias) return alert("Enter alias");

    await API.post("/register", { alias, type });

    alert("Registered → Waiting Approval");
    setAlias("");

    fetchData();
  };

  return (
    <div className="p-6 bg-black text-green-400 min-h-screen">

      <h2 className="text-xl mb-4">Register DID</h2>

      {/* FORM */}
      <div className="flex gap-3 mb-6">
        <input
          value={alias}
          placeholder="Alias"
          className="p-2 bg-gray-800"
          onChange={(e) => setAlias(e.target.value)}
        />

        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="bg-gray-800 p-2"
        >
          <option value="operator">Operator</option>
          <option value="machine">Machine</option>
        </select>

        <button
          onClick={submit}
          className="bg-green-500 px-4 py-2 text-black"
        >
          Register
        </button>
      </div>

      {/* 🔶 PENDING */}
      <h3 className="mb-2 text-yellow-400">Pending</h3>

      {pending.map(p => (
        <div key={p.did} className="bg-gray-900 p-3 mb-2 rounded flex justify-between">
          <span>{p.alias}</span>
          <span className="text-yellow-400">{p.status}</span>
        </div>
      ))}

      {/* 👇 OPERATORS */}
      <h3 className="mt-6 mb-2">Operators</h3>

      {operators.map(o => (
        <div key={o.did} className="bg-gray-900 p-3 mb-2 rounded flex justify-between">
          <span>{o.alias}</span>

          <span className={
            o.status === "ACTIVE"
              ? "text-green-400"
              : "text-yellow-400"
          }>
            {o.status}
          </span>
        </div>
      ))}

      {/* 👇 MACHINES */}
      <h3 className="mt-6 mb-2">Machines</h3>

      {machines.map(m => (
        <div key={m.did} className="bg-gray-900 p-3 mb-2 rounded flex justify-between">
          <span>{m.alias}</span>

          <span className={
            m.status === "ACTIVE"
              ? "text-green-400"
              : "text-yellow-400"
          }>
            {m.status}
          </span>
        </div>
      ))}

    </div>
  );
}

export default Register;