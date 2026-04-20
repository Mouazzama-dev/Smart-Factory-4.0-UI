import { useEffect, useState } from "react";
import API from "../services/api";

function Admin({ user }) {
  const [isAdmin, setIsAdmin] = useState(false);

  const [operators, setOperators] = useState([]);
  const [machines, setMachines] = useState([]);
  const [pending, setPending] = useState([]);

  const [selectedOperator, setSelectedOperator] = useState("");
  const [selectedMachine, setSelectedMachine] = useState("");

  useEffect(() => {
    checkAdmin();
    fetchData();
  }, []);

  const checkAdmin = async () => {
    const res = await API.post("/is-admin", { address: user });
    setIsAdmin(res.data.isAdmin);
  };

  const fetchData = async () => {
    const res = await API.get("/identity/all");
    setOperators(res.data.operators);
    setMachines(res.data.machines);
    setPending(res.data.pending);
  };

  const approve = async (did) => {
    await API.post("/approve", { did, address: user });
    alert("Approved ✅");
    fetchData();
  };

  const issuePermit = async () => {
    if (!selectedOperator || !selectedMachine) {
      return alert("Select both operator & machine");
    }

    await API.post("/issue-permit", {
      operatorDid: selectedOperator,
      deviceDid: selectedMachine,
      address: user,
    });

    alert("Permit Issued 🔐");
  };

  if (!isAdmin) {
    return <div className="p-6 text-red-500">❌ Only Admin Allowed</div>;
  }

  return (
    <div className="p-6 bg-black text-green-400 min-h-screen">

      <h2 className="text-xl mb-6">Admin Panel</h2>

      {/* ===================== */}
      {/* 🟡 PENDING APPROVAL */}
      {/* ===================== */}
      <div className="mb-10">
        <h3 className="mb-3 text-yellow-400">Pending Approvals</h3>

        {pending.length === 0 && <p>No pending items</p>}

        {pending.map(p => (
          <div key={p.did} className="bg-gray-900 p-3 mb-2 rounded flex justify-between items-center">
            <span>{p.alias} ({p.type})</span>

            <button
              onClick={() => approve(p.did)}
              className="bg-green-500 px-3 py-1 text-black"
            >
              Approve
            </button>
          </div>
        ))}
      </div>

      {/* ===================== */}
      {/* 🔵 ACTIVE IDENTITIES */}
      {/* ===================== */}
      <div className="mb-10">
        <h3 className="mb-3 text-blue-400">Active Operators</h3>
        {operators.map(o => (
          <div key={o.did} className="bg-gray-800 p-2 mb-1 rounded">
            {o.alias}
          </div>
        ))}

        <h3 className="mt-6 mb-3 text-blue-400">Active Machines</h3>
        {machines.map(m => (
          <div key={m.did} className="bg-gray-800 p-2 mb-1 rounded">
            {m.alias}
          </div>
        ))}
      </div>

      {/* ===================== */}
      {/* 🔐 ISSUE PERMIT BOX */}
      {/* ===================== */}
      <div className="bg-gray-900 p-5 rounded border border-green-500">

        <h3 className="mb-4 text-green-300">Issue Permit</h3>

        <div className="flex gap-3">

          {/* Operator */}
          <select
            onChange={(e) => setSelectedOperator(e.target.value)}
            className="bg-gray-800 p-2"
          >
            <option>Select Operator</option>
            {operators.map(o => (
              <option key={o.did} value={o.did}>
                {o.alias}
              </option>
            ))}
          </select>

          {/* Machine */}
          <select
            onChange={(e) => setSelectedMachine(e.target.value)}
            className="bg-gray-800 p-2"
          >
            <option>Select Machine</option>
            {machines.map(m => (
              <option key={m.did} value={m.did}>
                {m.alias}
              </option>
            ))}
          </select>

          <button
            onClick={issuePermit}
            className="bg-green-500 px-4 py-2 text-black"
          >
            Issue Permit
          </button>
        </div>

      </div>

    </div>
  );
}

export default Admin;