import { useEffect, useState } from "react";
import API from "../services/api";

function Execute() {
  const [operators, setOperators] = useState([]);
  const [machines, setMachines] = useState([]);

  const [operator, setOperator] = useState("");
  const [machine, setMachine] = useState("");
  const [action, setAction] = useState("SWITCH_ON");

  const [result, setResult] = useState(null);
  const [logs, setLogs] = useState([]);
  const [machineActions, setMachineActions] = useState([]);

  // 🔄 Load identities
  const fetchData = async () => {
    const res = await API.get("/identity/all");
    setOperators(res.data.operators || []);
    setMachines(res.data.machines || []);
  };

  // 🔄 Load logs
  const fetchLogs = async () => {
    try {
      const res = await API.get("/logs");
      setLogs(res.data);
    } catch (e) {
      console.log("Log fetch error", e);
    }
  };

  useEffect(() => {
    fetchData();
    fetchLogs();

    const interval = setInterval(fetchLogs, 2000);
    return () => clearInterval(interval);
  }, []);

  // ✅ machine select hone par uske actions lao
  useEffect(() => {
    const selectedMachine = machines.find((m) => m.did === machine);

    if (selectedMachine?.allowedActions?.length > 0) {
      setMachineActions(selectedMachine.allowedActions);
      setAction(selectedMachine.allowedActions[0]);
    } else {
      setMachineActions([]);
      setAction("");
    }
  }, [machine, machines]);

  // 🚀 EXECUTION FLOW
  const run = async () => {
    try {
      if (!operator || !machine) {
        return alert("Select operator & machine");
      }

      if (!action) {
        return alert("No action available for selected machine");
      }

      // 1️⃣ DID RESOLUTION
      let r1 = await API.post("/resolve-did", {
        operatorDid: operator,
        deviceDid: machine,
      });
      if (!r1.data.success) return setResult(r1.data);

      // 2️⃣ VC VERIFY
      let r2 = await API.post("/verify-vc", {
        operatorDid: operator,
      });
      if (!r2.data.success) return setResult(r2.data);

      // 3️⃣ AUTHORIZATION
      let r3 = await API.post("/authorize", {
        vcs: r2.data.vcs,
        deviceDid: machine,
        action,
      });
      if (!r3.data.success) return setResult(r3.data);

      // 4️⃣ LOG
      await API.post("/log", {
        operatorDid: operator,
        deviceDid: machine,
        action,
      });

      // 5️⃣ BATCH
      let r5 = await API.post("/batch", { action });

      // 6️⃣ BLOCKCHAIN
      let r6 = await API.post("/blockchain", {
        operatorDid: operator,
        deviceDid: machine,
      });

      setResult({
        success: true,
        step: r6.data.step,
        bufferSize: r5.data.size,
        tx: r6.data.tx || null,
      });
    } catch (err) {
      console.error(err);
      setResult({
        success: false,
        step: "ERROR",
      });
    }
  };

  return (
    <div className="p-6 text-green-400 bg-black min-h-screen">
      <h2 className="text-xl mb-4">Factory Execution</h2>

      {/* Controls */}
      <div className="flex flex-wrap gap-3">
        <select
          onChange={(e) => setOperator(e.target.value)}
          className="bg-gray-800 p-2"
        >
          <option value="">Select Operator</option>
          {operators.map((o) => (
            <option key={o.did} value={o.did}>
              {o.alias}
            </option>
          ))}
        </select>

        <select
          onChange={(e) => setMachine(e.target.value)}
          className="bg-gray-800 p-2"
        >
          <option value="">Select Machine</option>
          {machines.map((m) => (
            <option key={m.did} value={m.did}>
              {m.alias}
            </option>
          ))}
        </select>

        <select
          value={action}
          onChange={(e) => setAction(e.target.value)}
          className="bg-gray-800 p-2"
          disabled={machineActions.length === 0}
        >
          {machineActions.length === 0 ? (
            <option value="">No actions available</option>
          ) : (
            machineActions.map((act) => (
              <option key={act} value={act}>
                {act}
              </option>
            ))
          )}
        </select>

        <button
          onClick={run}
          className="bg-green-500 px-4 py-2 text-black"
        >
          Execute
        </button>
      </div>

      {/* ✅ selected machine ops preview */}
      {machine && machineActions.length > 0 && (
        <div className="mt-4 bg-gray-900 p-3 rounded">
          <p className="text-sm text-blue-300">
            Allowed operations: {machineActions.join(", ")}
          </p>
        </div>
      )}

      {/* RESULT */}
      {result && (
        <div className="mt-6 bg-gray-900 p-4 rounded">
          <p>Success: {result.success ? "YES" : "NO"}</p>
          <p>Step: {result.step}</p>
          <p>Buffer: {result.bufferSize || 0}</p>
          {result.tx && <p>TX: {result.tx}</p>}
        </div>
      )}

      {/* 🔥 LIVE ACTIVITY PANEL */}
      <div className="mt-6">
        <h3 className="mb-2 text-blue-400">Live Activity</h3>

        <div className="bg-gray-900 p-4 rounded h-64 overflow-y-auto text-sm">
          {logs.length === 0 && (
            <p className="text-gray-500">No activity yet...</p>
          )}

          {logs.map((log, i) => {
            let color = "text-green-400";

            if (log.includes("BLOCKED")) color = "text-red-400";
            if (log.includes("TX")) color = "text-yellow-400";
            if (log.includes("Waiting")) color = "text-yellow-300";
            if (log.includes("Sending")) color = "text-yellow-300";

            return (
              <div
                key={i}
                className={`border-b border-gray-700 py-1 ${color}`}
              >
                {log}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Execute;