
import crypto from "node:crypto";

const ACTIVATION_DAYS = 30;
const DEFAULT_RESEND_FROM = "MiniLearners <onboarding@resend.dev>";
const EXPECTED_PRODUCT_TITLE = "MiniLearners Creator Studio";

function respond(status, message) {
  return new Response(JSON.stringify({ message }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

// Lynk documentation:
// SHA256(grandTotal + refId + message_id + merchant_key)
function verifyLynkSignature({ amount, refId, messageId, receivedSignature, merchantKey }) {
  if (!amount || !refId || !messageId || !receivedSignature || !merchantKey) {
    return { valid: false, reason: "signature_fields_missing" };
  }

  const signatureString = `${amount}${refId}${messageId}${merchantKey}`;

  const expected = crypto
    .createHash("sha256")
    .update(signatureString, "utf8")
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

async function getExistingActivation(supabaseUrl, serviceKey, refId) {
  const url = new URL(`${supabaseUrl}/rest/v1/activation_codes`);

  url.searchParams.set("select", "id,status");
  url.searchParams.set("provider", "eq.lynk");
  url.searchParams.set("external_order_id", `eq.${refId}`);
  url.searchParams.set("limit", "1");

  const response = await fetch(url, {
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Supabase duplicate check failed (${response.status})`);
  }

  return response.json();
}

async function createActivation(supabaseUrl, serviceKey, refId, buyerEmail) {
  const code = `ML-${crypto.randomBytes(18).toString("hex").toUpperCase()}`;
  const codeHash = crypto.createHash("sha256").update(code).digest("hex");

  const expiresAt = new Date(
    Date.now() + ACTIVATION_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();

  const response = await fetch(`${supabaseUrl}/rest/v1/activation_codes`, {
    method: "POST",
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify({
      provider: "lynk",
      external_order_id: refId,
      buyer_email: buyerEmail,
      code_hash: codeHash,
      status: "issued",
      expires_at: expiresAt,
    }),
  });

  if (response.status === 409) {
    return { duplicate: true };
  }

  if (!response.ok) {
    const details = await response.text();
    console.error("Supabase activation insert failed:", response.status, details);
    throw new Error(`Could not save activation record (${response.status})`);
  }

  const rows = await response.json();

  if (!Array.isArray(rows) || !rows[0]?.id) {
    throw new Error("Supabase did not return the activation record ID");
  }

  return {
    duplicate: false,
    id: rows[0].id,
    code,
    expiresAt,
  };
}

async function deleteActivation(supabaseUrl, serviceKey, recordId) {
  const url = new URL(`${supabaseUrl}/rest/v1/activation_codes`);
  url.searchParams.set("id", `eq.${recordId}`);

  const response = await fetch(url, {
    method: "DELETE",
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
    },
  });

  if (!response.ok) {
    throw new Error(
      `Could not remove unsent activation record (${response.status})`
    );
  }
}

async function sendActivationEmail(apiKey, from, to, code, expiresAt) {
  const formattedExpiry = new Date(expiresAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });

  const safeCode = escapeHtml(code);

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: "Your MiniLearners Creator Studio Full Access code",
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#333;line-height:1.6">
          <h2>Your MiniLearners Full Access is ready!</h2>
          <p>Thank you for your purchase. Use the activation code below to unlock Full Access in MiniLearners Creator Studio.</p>
          <div style="padding:18px;background:#f5f2e9;border-radius:10px;text-align:center;font-size:24px;font-weight:bold;letter-spacing:2px">${safeCode}</div>
          <p>Sign in to MiniLearners Creator Studio using the same email address used for your purchase, then enter this code in the activation section.</p>
          <p>This code is single-use and expires on <strong>${formattedExpiry} UTC</strong>.</p>
          <p>If you did not make this purchase, please contact MiniLearners support.</p>
          <p>Warm regards,<br>MiniLearners</p>
        </div>`,
      text: `Thank you for purchasing MiniLearners Creator Studio Full Access. Your activation code is: ${code}\n\nSign in using the same email address used for your purchase, then enter this code in the app. This single-use code expires on ${formattedExpiry} UTC.`,
    }),
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    console.error("Resend email failed:", response.status, result);
    throw new Error(`Resend rejected the activation email (${response.status})`);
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
  const resendApiKey = process.env.RESEND_API_KEY;
  const resendFrom = process.env.RESEND_FROM_EMAIL || DEFAULT_RESEND_FROM;

  console.info("Lynk webhook configuration:", {
    merchantKeyConfigured: Boolean(merchantKey),
    supabaseUrlConfigured: Boolean(supabaseUrl),
    serviceRoleConfigured: Boolean(serviceKey),
    resendKeyConfigured: Boolean(resendApiKey),
  });

  if (!merchantKey || !supabaseUrl || !serviceKey || !resendApiKey) {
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

    if (payload.event !== "payment.received") {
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

    console.info("Lynk payment notification received:", {
      refIdPresent: Boolean(refId),
      messageIdPresent: Boolean(messageId),
      amountPresent: Boolean(amount),
      buyerEmailPresent: Boolean(buyerEmail),
      itemCount: Array.isArray(payment.items) ? payment.items.length : 0,
    });

    if (
      data.message_action !== "SUCCESS" ||
      String(data.message_code) !== "0"
    ) {
      return respond(200, "Payment was not successful; no activation issued");
    }

    if (!refId || !messageId || !amount || !buyerEmail) {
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
    const expectedTitle = process.env.LYNK_PRODUCT_TITLE || EXPECTED_PRODUCT_TITLE;

    const matchingProduct = items.some((item) => {
      const itemTitle = String(item.title || "").toLowerCase();
      const itemUuid = String(item.uuid || "");

      if (expectedUuid) {
        return itemUuid === expectedUuid;
      }

      return (
        itemTitle.includes(expectedTitle.toLowerCase()) &&
        itemTitle.includes("akses penuh")
      );
    });

    if (!matchingProduct) {
      console.info("Lynk payment did not contain the configured Full Access product.");
      return respond(200, "Product does not match MiniLearners Full Access");
    }

    const existing = await getExistingActivation(
      supabaseUrl,
      serviceKey,
      refId
    );

    if (existing.length > 0) {
      console.info("Activation already exists for Lynk payment:", {
        refId,
        status: existing[0].status,
      });

      return respond(200, "Activation already issued for this payment");
    }

    const activation = await createActivation(
      supabaseUrl,
      serviceKey,
      refId,
      buyerEmail
    );

    if (activation.duplicate) {
      return respond(200, "Activation already issued for this payment");
    }

    try {
      const emailResult = await sendActivationEmail(
        resendApiKey,
        resendFrom,
        buyerEmail,
        activation.code,
        activation.expiresAt
      );

      console.info("Lynk activation email accepted by Resend:", {
        refId,
        emailId: emailResult.id || null,
      });
    } catch (emailError) {
      try {
        await deleteActivation(supabaseUrl, serviceKey, activation.id);
        console.warn("Removed Lynk activation because email was not sent:", refId);
      } catch (cleanupError) {
        console.error("CRITICAL: Lynk email failed and cleanup failed:", {
          refId,
          cleanupMessage: cleanupError.message,
        });
      }

      throw emailError;
    }

    return respond(
      200,
      "Lynk payment verified. Activation code created and email accepted."
    );
  } catch (error) {
    console.error("Lynk webhook processing failed:", error);
    return respond(500, "Webhook processing failed");
  }
};
