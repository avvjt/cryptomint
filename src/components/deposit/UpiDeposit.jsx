
import { useEffect, useMemo, useState } from "react";
import {
  Copy,
  QrCode,
  Upload,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";

const API =
  import.meta.env.VITE_API_BASE_URL ||
  "https://backendxmint.onrender.com";

export default function UpiDeposit() {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [amount, setAmount] = useState("1000");
  const [utr, setUtr] = useState("");
  const [screenshot, setScreenshot] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const token = localStorage.getItem("token");

  const fetchInfo = async (refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const response = await fetch(
        `${API}/api/deposits/upi-info`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load UPI information."
        );
      }

      setInfo(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchInfo();
  }, []);

  const inrAmount = Number(amount);

  const estimatedUsdt = useMemo(() => {
    if (!info?.exchangeRate || !Number.isFinite(inrAmount)) {
      return 0;
    }

    return inrAmount / Number(info.exchangeRate);
  }, [amount, info]);

  const upiLink = useMemo(() => {
    if (!info?.settings || inrAmount < 1000) return "";

    const params = new URLSearchParams({
      pa: info.settings.upiId,
      pn: info.settings.payeeName,
      am: inrAmount.toFixed(2),
      cu: "INR",
      tn: "CryptoMintX Deposit",
    });

    return `upi://pay?${params.toString()}`;
  }, [info, amount]);

  const qrUrl = upiLink
    ? `https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodeURIComponent(upiLink)}`
    : "";

  const copyUpiId = async () => {
    try {
      await navigator.clipboard.writeText(
        info.settings.upiId
      );
      setMessage("UPI ID copied.");
    } catch {
      setError("Unable to copy UPI ID.");
    }
  };

  const submitDeposit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!Number.isFinite(inrAmount) || inrAmount < 1000) {
      setError("Minimum UPI deposit is ₹1,000.");
      return;
    }

    if (!utr.trim()) {
      setError("Please enter your UTR number.");
      return;
    }

    if (!screenshot) {
      setError("Please upload your payment screenshot.");
      return;
    }

    try {
      setSubmitting(true);

      // Refresh the rate immediately before submission.
      // The backend uses the same cached quote when available.
      const quoteResponse = await fetch(
        `${API}/api/deposits/upi-info`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const quoteData = await quoteResponse.json();

      if (!quoteResponse.ok) {
        throw new Error(
          quoteData.message || "Unable to refresh exchange rate."
        );
      }

      setInfo(quoteData);

      
const formData = new FormData();

if (!info?.quoteToken) {
  throw new Error("Exchange-rate quote missing. Please refresh.");
}

formData.append("inrAmount", inrAmount.toFixed(2));
formData.append("utr", utr.trim());
formData.append("screenshot", screenshot);
formData.append("quoteToken", info.quoteToken);


      const response = await fetch(
        `${API}/api/deposits/upi`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Deposit submission failed."
        );
      }

      setMessage(
        `Deposit submitted successfully! ${Number(data.amount).toFixed(6)} USDT is awaiting admin approval.`
      );

      setUtr("");
      setScreenshot(null);
      setAmount("1000");

      const fileInput = document.getElementById(
        "upi-payment-screenshot"
      );

      if (fileInput) fileInput.value = "";
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-[32px] border border-white/5 bg-[#111318] p-8 text-center text-zinc-400">
        Loading UPI payment details...
      </div>
    );
  }

  if (error && !info) {
    return (
      <div className="rounded-[32px] border border-red-500/20 bg-[#111318] p-6">
        <p className="text-red-400">{error}</p>
        <button
          onClick={() => fetchInfo()}
          className="mt-4 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-[32px] border border-white/5 bg-[#111318] p-6 md:p-8">

      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">
            UPI Deposit
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            Deposit INR and receive USDT in your wallet.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchInfo(true)}
          disabled={refreshing}
          className="rounded-xl border border-white/10 p-3 text-zinc-400 hover:text-white"
        >
          <RefreshCw
            size={18}
            className={refreshing ? "animate-spin" : ""}
          />
        </button>
      </div>

      {error && (
        <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {message && (
        <div className="mt-5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-400">
          {message}
        </div>
      )}

      {!info?.settings?.upiId ? (
        <p className="mt-6 text-sm text-amber-400">
          UPI deposits are currently unavailable.
        </p>
      ) : (
        <form onSubmit={submitDeposit} className="mt-8 grid gap-8 lg:grid-cols-2">

          {/* PAYMENT DETAILS */}

          <div className="space-y-6">

            <div>
              <label className="mb-2 block text-sm text-zinc-400">
                Deposit Amount (INR)
              </label>

              <input
                type="number"
                min="1000"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#080a0f] px-4 py-4 text-lg text-white outline-none focus:border-emerald-500"
                placeholder="Enter amount"
                required
              />

              <p className="mt-2 text-xs text-zinc-500">
                Minimum deposit: ₹1,000
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
              <p className="text-xs text-zinc-500">
                Estimated USDT received
              </p>

              <p className="mt-2 text-3xl font-bold text-emerald-400">
                {estimatedUsdt > 0
                  ? `${estimatedUsdt.toFixed(6)} USDT`
                  : "0.000000 USDT"}
              </p>

              <p className="mt-2 text-xs text-zinc-500">
                1 USDT = ₹{Number(info.exchangeRate).toFixed(4)}
              </p>

              <p className="mt-1 text-[11px] text-zinc-600">
                Rate reference: {info.rateSource}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 p-5">
              <p className="text-xs text-zinc-500">
                Pay to UPI ID
              </p>

              <div className="mt-2 flex items-center justify-between gap-3">
                <span className="break-all font-semibold text-white">
                  {info.settings.upiId}
                </span>

                <button
                  type="button"
                  onClick={copyUpiId}
                  className="shrink-0 rounded-lg border border-white/10 p-2 text-zinc-400 hover:text-white"
                >
                  <Copy size={16} />
                </button>
              </div>

              <p className="mt-3 text-xs text-zinc-500">
                Payee: {info.settings.payeeName}
              </p>
            </div>

          </div>

          {/* QR CODE */}

          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.02] p-6">

            <QrCode size={24} className="text-emerald-400" />

            <h3 className="mt-3 font-semibold">
              Scan to Pay
            </h3>

            {qrUrl && inrAmount >= 1000 ? (
              <img
                src={qrUrl}
                alt="Dynamic UPI payment QR code"
                className="mt-5 h-60 w-60 rounded-xl bg-white p-2"
              />
            ) : (
              <div className="mt-5 flex h-60 w-60 items-center justify-center rounded-xl bg-white/5 text-center text-sm text-zinc-500">
                Enter at least ₹1,000 to generate QR
              </div>
            )}

            <p className="mt-4 text-center text-xs text-zinc-500">
              Scan using any supported UPI app.
              Verify the payee name and amount before paying.
            </p>

          </div>

          {/* PAYMENT PROOF */}

          <div className="space-y-5 lg:col-span-2">

            <div>
              <label className="mb-2 block text-sm text-zinc-400">
                UTR / UPI Reference Number
              </label>

              <input
                type="text"
                value={utr}
                onChange={(e) => setUtr(e.target.value.toUpperCase())}
                placeholder="Enter your UTR number"
                maxLength={22}
                className="w-full rounded-xl border border-white/10 bg-[#080a0f] px-4 py-3 text-white outline-none focus:border-emerald-500"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-zinc-400">
                Payment Screenshot
              </label>

              <label
                htmlFor="upi-payment-screenshot"
                className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 bg-white/[0.02] p-8 text-center hover:border-emerald-500/50"
              >
                <Upload size={25} className="text-zinc-400" />

                <span className="mt-3 text-sm text-white">
                  {screenshot ? screenshot.name : "Choose payment screenshot"}
                </span>

                <span className="mt-1 text-xs text-zinc-500">
                  JPG, PNG or WebP · Maximum 5MB
                </span>
              </label>

              <input
                id="upi-payment-screenshot"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];

                  if (!file) return;

                  if (file.size > 5 * 1024 * 1024) {
                    setError("Screenshot must be 5MB or smaller.");
                    e.target.value = "";
                    setScreenshot(null);
                    return;
                  }

                  setError("");
                  setScreenshot(file);
                }}
              />
            </div>

            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-xs text-amber-300">
              Your deposit will remain pending until the admin verifies your payment. USDT will only be credited after approval.
            </div>

            <button
              type="submit"
              disabled={
                submitting ||
                inrAmount < 1000 ||
                !screenshot ||
                !utr.trim()
              }
              className="w-full rounded-xl bg-emerald-500 px-5 py-4 font-semibold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {submitting ? "Submitting Deposit..." : "I Have Paid — Submit Deposit"}
            </button>

          </div>
        </form>
      )}
    </div>
  );
        }
