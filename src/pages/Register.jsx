import { useEffect, useState } from "react";
import API from "../services/api";
import { ACTION_MAP } from "../actionmap";


function Register() {
  const [alias, setAlias] = useState("");
  const [type, setType] = useState("operator");
  const [allowedActions, setAllowedActions] = useState([]);

  // ✅ separate states
  const [operators, setOperators] = useState([]);
  const [machines, setMachines] = useState([]);
  const [pending, setPending] = useState([]);

  // const machineActionOptions = [
  //   "MOVE_UP",
  //   "MOVE_DOWN",
  //   "SWITCH_ON",
  //   "SWITCH_OFF",
  //   "ROTATE",
  //   "CUT",
  // ];
  const machineActionOptions = Object.keys(ACTION_MAP);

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

  const toggleAction = (action) => {
    setAllowedActions((prev) =>
      prev.includes(action)
        ? prev.filter((item) => item !== action)
        : [...prev, action]
    );
  };

  // ➕ Register
  const submit = async () => {
    if (!alias) return alert("Enter alias");

    if (type === "machine" && allowedActions.length === 0) {
      return alert("Select at least one machine operation");
    }

    await API.post("/register", {
      alias,
      type,
      allowedActions: type === "machine" ? allowedActions : [],
    });

    alert("Registered → Waiting Approval");
    setAlias("");
    setType("operator");
    setAllowedActions([]);

    fetchData();
  };

  return (
    <div className="p-6 bg-black text-green-400 min-h-screen">
      <h2 className="text-xl mb-4">Register DID</h2>

      {/* FORM */}
      <div className="flex flex-col gap-4 mb-6 max-w-3xl">
        <div className="flex gap-3 flex-wrap">
          <input
            value={alias}
            placeholder="Alias"
            className="p-2 bg-gray-800"
            onChange={(e) => setAlias(e.target.value)}
          />

          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              if (e.target.value !== "machine") {
                setAllowedActions([]);
              }
            }}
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

        {/* ✅ Machine operations */}
        {type === "machine" && (
          <div className="bg-gray-900 p-4 rounded">
            <h3 className="mb-3 text-green-300">Select Machine Operations</h3>

            <div className="flex flex-wrap gap-3">
              {machineActionOptions.map((action) => {
                const selected = allowedActions.includes(action);

                return (
                  <button
                    type="button"
                    key={action}
                    onClick={() => toggleAction(action)}
                    className={`px-3 py-2 rounded border ${
                      selected
                        ? "bg-green-500 text-black border-green-500"
                        : "bg-gray-800 text-green-400 border-gray-700"
                    }`}
                  >
                    {action}
                  </button>
                );
              })}
            </div>

            <p className="mt-3 text-sm text-gray-400">
              Selected:{" "}
              {allowedActions.length > 0
                ? allowedActions.join(", ")
                : "No operations selected"}
            </p>
          </div>
        )}
      </div>

      {/* 🔶 PENDING */}
      <h3 className="mb-2 text-yellow-400">Pending</h3>

      {pending.length === 0 && (
        <div className="bg-gray-900 p-3 mb-2 rounded text-gray-400">
          No pending registrations
        </div>
      )}

      {pending.map((p) => (
        <div
          key={p.did}
          className="bg-gray-900 p-3 mb-2 rounded flex justify-between items-start"
        >
          <div>
            <span>{p.alias}</span>
            <p className="text-xs text-gray-400 mt-1">{p.type}</p>

            {p.type === "machine" && p.allowedActions?.length > 0 && (
              <p className="text-xs text-blue-300 mt-1">
                Ops: {p.allowedActions.join(", ")}
              </p>
            )}
          </div>

          <span className="text-yellow-400">{p.status}</span>
        </div>
      ))}

      {/* 👇 OPERATORS */}
      <h3 className="mt-6 mb-2">Operators</h3>

      {operators.length === 0 && (
        <div className="bg-gray-900 p-3 mb-2 rounded text-gray-400">
          No active operators
        </div>
      )}

      {operators.map((o) => (
        <div
          key={o.did}
          className="bg-gray-900 p-3 mb-2 rounded flex justify-between"
        >
          <span>{o.alias}</span>

          <span
            className={
              o.status === "ACTIVE" ? "text-green-400" : "text-yellow-400"
            }
          >
            {o.status}
          </span>
        </div>
      ))}

      {/* 👇 MACHINES */}
      <h3 className="mt-6 mb-2">Machines</h3>

      {machines.length === 0 && (
        <div className="bg-gray-900 p-3 mb-2 rounded text-gray-400">
          No active machines
        </div>
      )}

      {machines.map((m) => (
        <div
          key={m.did}
          className="bg-gray-900 p-3 mb-2 rounded flex justify-between items-start"
        >
          <div>
            <span>{m.alias}</span>

            {m.allowedActions?.length > 0 && (
              <p className="text-xs text-blue-300 mt-1">
                Ops: {m.allowedActions.join(", ")}
              </p>
            )}
          </div>

          <span
            className={
              m.status === "ACTIVE" ? "text-green-400" : "text-yellow-400"
            }
          >
            {m.status}
          </span>
        </div>
      ))}
    </div>
  );
}

export default Register;