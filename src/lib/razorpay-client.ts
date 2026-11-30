// Loads Razorpay Checkout in the browser and opens it.

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void; on: (e: string, cb: (r: any) => void) => void };
  }
}

function loadScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Could not load the payment window. Check your connection."));
    document.body.appendChild(s);
  });
}

export type PaymentResult =
  | { status: "success"; razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }
  | { status: "failed"; reason: string }
  | { status: "cancelled" };

export async function openRazorpay(opts: {
  keyId: string;
  razorpayOrderId: string;
  amount: number;
  orderNumber: string;
  prefill: { name: string; email: string; contact: string };
}): Promise<PaymentResult> {
  await loadScript();
  const themeColor = getComputedStyle(document.documentElement).getPropertyValue("--brand-red").trim();
  return new Promise((resolve) => {
    let settled = false;
    const done = (r: PaymentResult) => {
      if (!settled) {
        settled = true;
        resolve(r);
      }
    };
    const rzp = new window.Razorpay!({
      key: opts.keyId,
      order_id: opts.razorpayOrderId,
      amount: opts.amount,
      currency: "INR",
      name: "Ittrafa",
      description: `Order ${opts.orderNumber}`,
      prefill: opts.prefill,
      theme: { color: themeColor },
      handler: (r: any) => done({ status: "success", ...r }),
      modal: { ondismiss: () => done({ status: "cancelled" }) },
    });
    rzp.on("payment.failed", (r: any) => done({ status: "failed", reason: r?.error?.description ?? "Payment failed" }));
    rzp.open();
  });
}
