
import { useState } from "react";

import deposit from "../data/deposit";

import DepositHeader from "../components/deposit/DepositHeader";
import NetworkSelector from "../components/deposit/NetworkSelector";
import DepositAddress from "../components/deposit/DepositAddress";
import UploadHash from "../components/deposit/UploadHash";
import DepositGuide from "../components/deposit/DepositGuide";
import DepositHistory from "../components/deposit/DepositHistory";

export default function Deposit() {
  const [selected, setSelected] = useState("BEP20");

  return (
    <div
      className="
        mx-auto
        max-w-7xl
        space-y-6
        px-4
        py-6
        lg:px-8
      "
    >
      <DepositHeader />

      <NetworkSelector
        selected={selected}
        onChange={setSelected}
      />

      {selected === "BEP20" && (
        <>
          <DepositAddress
            address={deposit.address}
            qr={deposit.qr}
          />

          <UploadHash />

          <DepositGuide
            minimum={deposit.minimumDeposit}
            confirmations={deposit.confirmations}
          />
        </>
      )}

      {selected === "UPI" && (
        <div className="rounded-[32px] border border-white/5 bg-[#111318] p-6">
          <h2 className="text-xl font-bold">
            UPI Deposit
          </h2>

          <p className="mt-2 text-sm text-zinc-400">
            UPI deposit interface is coming in the next step.
          </p>
        </div>
      )}

      <DepositHistory />
    </div>
  );
}
