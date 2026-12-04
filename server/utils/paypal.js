export function paypalClientId() {
    const { PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET, PAYPAL_MERCHANT_ID, PAYPAL_ENV } = process.env;
    if (PAYPAL_CLIENT_SECRET && PAYPAL_MERCHANT_ID && ["sandbox", "live"].includes(PAYPAL_ENV)) {
        return PAYPAL_CLIENT_ID || null;
    }
    return null;
}

export async function verifyPayPalPayment(order, paypalOrderId) {
    const clientId = paypalClientId();
    if (!clientId) throw Object.assign(new Error("PayPal is not configured"), { status: 503 });
    if (typeof paypalOrderId !== "string" || !/^[A-Za-z0-9-]{1,64}$/.test(paypalOrderId)) {
        throw Object.assign(new Error("Invalid PayPal order ID"), { status: 400 });
    }
    const host = process.env.PAYPAL_ENV === "live"
        ? "https://api-m.paypal.com"
        : "https://api-m.sandbox.paypal.com";
    const credentials = Buffer.from(`${clientId}:${process.env.PAYPAL_CLIENT_SECRET}`).toString("base64");
    const token = await fetch(`${host}/v1/oauth2/token`, {
        method: "POST",
        headers: { Authorization: `Basic ${credentials}` },
        body: new URLSearchParams({ grant_type: "client_credentials" }),
        signal: AbortSignal.timeout(10000),
    });
    if (!token.ok) throw Object.assign(new Error("Could not authenticate with PayPal"), { status: 502 });
    const { access_token } = await token.json();
    const response = await fetch(`${host}/v2/checkout/orders/${paypalOrderId}`, {
        headers: { Authorization: `Bearer ${access_token}` },
        signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
        throw Object.assign(new Error("Could not verify payment with PayPal"), {
            status: response.status === 404 ? 400 : 502,
        });
    }

    const result = await response.json();
    const [unit] = result.purchase_units ?? [];
    const [capture] = unit?.payments?.captures ?? [];
    if (result.status !== "COMPLETED" || result.purchase_units?.length !== 1 ||
        unit?.custom_id !== order.id || unit?.payee?.merchant_id !== process.env.PAYPAL_MERCHANT_ID ||
        unit?.payments?.captures?.length !== 1 || capture?.status !== "COMPLETED" ||
        capture.amount?.currency_code !== "USD" || capture.amount.value !== order.totalPrice.toFixed(2)) {
        throw Object.assign(new Error("PayPal payment does not match this order"), { status: 400 });
    }
    return { id: result.id, status: capture.status, update_time: capture.update_time };
}
