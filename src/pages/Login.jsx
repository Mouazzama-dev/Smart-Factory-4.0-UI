import { useState } from "react";

function Login({ setUser }) {
  const [error, setError] = useState("");

const connectWallet = async () => {
  try {
    console.log("clicked");

    if (!window.ethereum) {
      alert("MetaMask not found ❌");
      return;
    }

    console.log("MetaMask detected");

    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });

    console.log("Accounts:", accounts);

    setUser(accounts[0]);

  } catch (err) {
    console.log("Error:", err);
  }
};

  return (
    <div className="h-screen flex flex-col items-center justify-center bg-black text-green-400">
      <button
        onClick={connectWallet}
        className="bg-green-500 text-black px-6 py-3 rounded"
      >
        Connect Wallet
      </button>

      {error && <p className="mt-4 text-red-500">{error}</p>}
    </div>
  );
}

export default Login;