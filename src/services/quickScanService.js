/**
 * @typedef {import("../domain/intelligence").QuickScanResult} QuickScanResult
 * @typedef {import("../domain/intelligence").QuickScanService} QuickScanService
 */

/** @param {AbortSignal | undefined} signal
 * @returns {Promise<void>}
 */
function waitForDemo(signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Scan was cancelled", "AbortError"));
      return;
    }

    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", abort);
      resolve();
    }, 750);
    const abort = () => {
      clearTimeout(timer);
      reject(new DOMException("Scan was cancelled", "AbortError"));
    };
    signal?.addEventListener("abort", abort, { once: true });
  });
}

/** @type {QuickScanService} */
export const demoQuickScanService = {
  async scan(mintAddress, signal) {
    await waitForDemo(signal);
    return {
      mintAddress,
      status: "INSUFFICIENT_DATA",
      completedAt: new Date().toISOString(),
      categories: [
        { id: "identity", label: "Token identity", status: "NOT_CONNECTED", message: "No chain provider configured." },
        { id: "market", label: "Market data", status: "NOT_CONNECTED", message: "No market data provider configured." },
        { id: "holders", label: "Holder structure", status: "NOT_CONNECTED", message: "No holder data provider configured." },
        { id: "security", label: "Risk conclusion", status: "INSUFFICIENT_DATA", message: "No evidence was collected; no conclusion is available." },
      ],
      evidence: [],
      conflicts: [],
      demo: true,
      limitations: [
        "This demo adapter makes no network requests.",
        "Address format validation does not establish that the address exists or is a token Mint.",
      ],
    };
  },
};
