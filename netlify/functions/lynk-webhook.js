
import crypto from "node:crypto";

const EXPECTED_PRODUCT_TITLE = "MiniLearners Creator Studio";

function respond(status, message, details = {}) {
  return new Response(JSON.stringify({ message, ...details }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

// Lynk signature:
// SHA256(grandTotal + refId + message_id + merchant_key)
function verifyLynkSignature({
  amount,
  refId,
  messageId,
  receivedSignature,
  merchantKey,
}) {
  if (
    amount === "" ||
    !refId ||
    !messageId ||
    !receivedSignature ||
    !merchantKey
  ) {
    return { valid: false, reason: "signature_fields_missing" };
  }

  const expected = crypto
    .createHash("sha256")
    .update(`${amount}${refId}${messageId}${merchantKey}`, "utf8")
    .digest("hex");

  const received = receivedSignature.trim().replace(/^Token\s+/i, "");

  if (!/^[a-f0-9]{64}$/i.test(received)) {
    return { valid: false, reason: "signature_format_invalid" };
  }

  const expectedBuffer = Buffer.from(expected, "hex");
  const receivedBuffer = Buffer.from(received, "hex");

  const valid =
    expectedBuffer.length === receivedBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, receivedBuffer);

  return {
    valid,
    reason: valid ? "signature_valid" : "signature_mismatch",
  };
}

async function activateVerifiedPayment({
  supabaseUrl,
  serviceKey,
  externalOrderId,
  buyerEmail,
}) {
  const response = await fetch(
    `${supabaseUrl}/rest/v1/rpc/activate_verified_payment`,
    {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        p_provider: "lynk",
        p_external_order_id: externalOrderId,
        p_buyer_email: buyerEmail,
      }),
    }
  );

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    console.error("Payment activation RPC failed:", {
      status: response.status,
      result,
    });
    throw new Error(`Payment activation failed (${response.status})`);
  }

  if (!result || result.success !== true) {
    console.error("Unexpected activation RPC response:", result);
    throw new Error("Payment activation returned an unexpected result");
  }

  return result;
}

export default async (request) => {
  console.info("Lynk webhook request received:", request.method);

  if (request.method !== "POST") {
    return respond(405, "Method not allowed");
  }

  const merchantKey = process.env.LYNK_MERCHANT_KEY;
  const supabaseUrl = (
    process.env.SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    ""
  ).replace(/\/$/, "");

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!merchantKey || !supabaseUrl || !serviceKey) {
    console.error("Missing required Lynk webhook configuration.");
    return respond(500, "Server configuration error");
  }

  try {
    const rawBody = await request.text();

    let payload;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return respond(400, "Invalid JSON payload");
    }

    if (payload?.event !== "payment.received") {
      return respond(200, "Event ignored");
    }

    const data = payload.data || {};
    const payment = data.message_data || {};
    const customer = payment.customer || {};
    const totals = payment.totals || {};

    const refId = String(payment.refId || "").trim();
    const messageId = String(data.message_id || "").trim();
    const amount = String(totals.grandTotal ?? "").trim();
    const buyerEmail = normalizeEmail(customer.email);
    const receivedSignature = request.headers.get("X-Lynk-Signature");

    if (
      data.message_action !== "SUCCESS" ||
      String(data.message_code) !== "0"
    ) {
      return respond(200, "Payment was not successful; no activation performed");
    }

    if (!refId || !messageId || amount === "" || !buyerEmail) {
      return respond(422, "Required payment information is missing");
    }

    if (!buyerEmail.includes("@")) {
      return respond(422, "Invalid customer email");
    }

    const verification = verifyLynkSignature({
      amount,
      refId,
      messageId,
      receivedSignature,
      merchantKey,
    });

    console.info("Lynk signature verification:", verification.reason);

    if (!verification.valid) {
      return respond(401, "Invalid Lynk signature");
    }

    const items = Array.isArray(payment.items) ? payment.items : [];
    const expectedUuid = process.env.LYNK_PRODUCT_UUID || "";
    const expectedTitle = (
      process.env.LYNK_PRODUCT_TITLE || EXPECTED_PRODUCT_TITLE
    ).toLowerCase();

    const matchingProduct = items.some((item) => {
      const itemTitle = String(item.title || "").toLowerCase();
      const itemUuid = String(item.uuid || "");

      if (expectedUuid) {
        return itemUuid === expectedUuid;
      }

      return (
        itemTitle.includes(expectedTitle) &&
        itemTitle.includes("akses penuh")
      );
    });

    if (!matchingProduct) {
      console.info("Lynk product did not match MiniLearners Full Access.");
      return respond(200, "Product does not match MiniLearners Full Access");
    }

    // Use the Lynk refId as the external order ID.
    // The database enforces uniqueness by provider + external_order_id.
    const result = await activateVerifiedPayment({
      supabaseUrl,
      serviceKey,
      externalOrderId: refId,
      buyerEmail,
    });

    if (result.duplicate === true) {
      console.info("Duplicate Lynk payment notification:", refId);
      return respond(200, "Payment already processed", result);
    }

    if (result.status === "pending") {
      console.info("Payment saved pending account registration:", refId);
      return respond(200, "Payment verified and saved pending account registration", result);
    }

    if (result.status === "activated") {
      console.info("MiniLearners Full Access activated:", refId);
      return respond(200, "Payment verified and Full Access activated", result);
    }

    console.warn("Payment recorded with an unrecognized status:", result);
    return respond(200, "Payment recorded", result);

  } catch (error) {
    console.error("Lynk webhook processing failed:", error);
    return respond(500, "Webhook processing failed");
  }
};
