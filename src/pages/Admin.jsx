import { useEffect, useState } from "react";
import API from "../services/api";

function Admin({ user }) {
  const [data, setData] = useState({ pending: [] });

  const load = async () => {
    const res = await API.get("/identity/all");
    setData(res.data);
  };

  const approve = async (did) => {
    try {
      await API.post("/approve", {
        did,
        address: user, // 🔥 wallet address
      });

      alert("Approved ✅");
      load();
    } catch (err) {
      alert("Only admin allowed ❌");
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="p-6 bg-black text-green-400 min-h-screen">
      <h2>Pending</h2>

      {data.pending.map((i) => (
        <div key={i.did} className="bg-gray-800 p-2 mb-2 flex justify-between">
          <span>{i.alias}</span>
          <button
            onClick={() => approve(i.did)}
            className="bg-green-500 text-black px-3"
          >
            Approve
          </button>
        </div>
      ))}
    </div>
  );
}

export default Admin;