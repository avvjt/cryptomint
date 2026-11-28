
import { useEffect, useState } from "react";

import {
  ArrowDownToLine,
  CheckCircle2,
  Clock3,
  XCircle,
  RefreshCw,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://backendxmint.onrender.com";

export default function DepositHistory() {
  const [deposits, setDeposits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDeposits = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("Please login to view deposit history.");
          return;
        }

        const res = await fetch(
          `${API_URL}/api/deposits/history`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(
            data.message || "Unable to load deposits."
          );
        }

        setDeposits(data.deposits || []);
      } catch (err) {
        console.error("Deposit history error:", err);

        setError(
          err.message || "Unable to load deposit history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDeposits();
  }, []);

  return (
    <section
      className="
        rounded-[32px]
        border
        border-white/5
        bg-gradient-to-br
        from-[#111318]
        to-[#0D1119]
        overflow-hidden
      "
    >
      {/* Header */}

      <div
        className="
          flex
          items-center
          justify-between
          border-b
          border-white/5
          p-6
        "
      >
        <div>
          <p
            className="
              uppercase
              tracking-[.25em]
              text-xs
              text-zinc-500
            "
          >
            History
          </p>

          <h2 className="mt-2 text-2xl font-bold">
            Recent Deposits
          </h2>
        </div>
      </div>

      {/* Loading */}

      {loading && (
        <div className="flex items-center justify-center gap-3 p-10 text-zinc-400">
          <RefreshCw size={18} className="animate-spin" />
          Loading deposits...
        </div>
      )}

      {/* Error */}

      {!loading && error && (
        <div className="p-8 text-center text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Empty State */}

      {!loading && !error && deposits.length === 0 && (
        <div className="p-10 text-center text-zinc-500">
          <ArrowDownToLine
            size={28}
            className="mx-auto mb-3 opacity-50"
          />

          <p>No deposits yet.</p>
        </div>
      )}

      {/* Deposit Records */}

      {!loading && !error && deposits.length > 0 && (
        <>
          {/* Desktop */}

          <div className="hidden lg:block">
            {deposits.map((item) => (
              <Row
                key={item._id}
                item={item}
              />
            ))}
          </div>

          {/* Mobile */}

          <div className="lg:hidden">
            {deposits.map((item) => (
              <MobileRow
                key={item._id}
                item={item}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

// =====================================================
// STATUS HELPER
// =====================================================

function getStatus(status) {
  switch (status) {
    case "CONFIRMED":
      return {
        label: "Completed",
        Icon: CheckCircle2,
        color: "text-[#00C076]",
      };

    case "PENDING":
      return {
        label: "Pending",
        Icon: Clock3,
        color: "text-[#F6C344]",
      };

    case "UNDER_REVIEW":
      return {
        label: "Under Review",
        Icon: Clock3,
        color: "text-[#F6C344]",
      };

    case "REJECTED":
      return {
        label: "Rejected",
        Icon: XCircle,
        color: "text-[#FF4D67]",
      };

    case "FAILED":
      return {
        label: "Failed",
        Icon: XCircle,
        color: "text-[#FF4D67]",
      };

    default:
      return {
        label: status || "Unknown",
        Icon: Clock3,
        color: "text-zinc-400",
      };
  }
}

// =====================================================
// AMOUNT HELPER
// =====================================================

function getAmount(item) {
  if (
    item.paymentMethod === "UPI" ||
    item.inrAmount != null
  ) {
    return `₹${Number(item.inrAmount).toLocaleString(
      "en-IN"
    )} → ${Number(item.amount).toFixed(4)} USDT`;
  }

  return `${item.amount} USDT`;
}

// =====================================================
// REFERENCE HELPER
// =====================================================

function getReference(item) {
  const reference =
    item.utr || item.txHash || "No reference";

  if (reference.length > 24) {
    return `${reference.slice(0, 12)}...${reference.slice(-8)}`;
  }

  return reference;
}

// =====================================================
// DATE HELPER
// =====================================================

function getDate(item) {
  const date = item.submittedAt || item.createdAt;

  if (!date) return "Date unavailable";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// =====================================================
// DESKTOP ROW
// =====================================================

function Row({ item }) {
  const status = getStatus(item.status);
  const StatusIcon = status.Icon;

  return (
    <div
      className="
        grid
        grid-cols-[80px_1.2fr_1fr_180px_120px]
        items-center
        border-b
        border-white/5
        px-6
        py-5
        transition
        hover:bg-[#171B22]
        last:border-none
      "
    >
      <div
        className="
          flex
          h-12
          w-12
          items-center
          justify-center
          rounded-2xl
          bg-[#1D66FF]/10
        "
      >
        <ArrowDownToLine
          size={20}
          className="text-[#1D66FF]"
        />
      </div>

      <div>
        <h3 className="font-semibold">
          {getAmount(item)}
        </h3>

        <p className="mt-1 text-sm text-zinc-500">
          {item.paymentMethod === "UPI"
            ? "UPI"
            : item.network}
        </p>
      </div>

      <div>
        <p
          className="
            break-all
            font-mono
            text-sm
            text-zinc-400
          "
        >
          {getReference(item)}
        </p>
      </div>

      <div>
        <p className="text-sm text-zinc-500">
          {getDate(item)}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <StatusIcon
          size={18}
          className={status.color}
        />

        <span
          className={`
            text-sm
            font-medium
            ${status.color}
          `}
        >
          {status.label}
        </span>
      </div>
    </div>
  );
}

// =====================================================
// MOBILE ROW
// =====================================================

function MobileRow({ item }) {
  const status = getStatus(item.status);
  const StatusIcon = status.Icon;

  return (
    <div
      className="
        border-b
        border-white/5
        p-5
        last:border-none
      "
    >
      <div className="flex justify-between gap-3">
        <div>
          <h3 className="font-semibold">
            {getAmount(item)}
          </h3>

          <p className="mt-1 text-sm text-zinc-500">
            {item.paymentMethod === "UPI"
              ? "UPI"
              : item.network}
          </p>
        </div>

        <div
          className={`
            flex
            items-center
            gap-2
            ${status.color}
          `}
        >
          <StatusIcon size={18} />

          <span className="text-sm">
            {status.label}
          </span>
        </div>
      </div>

      <p
        className="
          mt-4
          break-all
          font-mono
          text-xs
          text-zinc-500
        "
      >
        {getReference(item)}
      </p>

      <p
        className="
          mt-3
          text-xs
          text-zinc-600
        "
      >
        {getDate(item)}
      </p>
    </div>
  );
}
