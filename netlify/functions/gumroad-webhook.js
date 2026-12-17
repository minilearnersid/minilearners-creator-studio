
import crypto from "node:crypto";

const PRODUCT_ID = "UMI0K9Y5T3guGeg0rh380g==";
const ACTIVATION_DAYS = 30;
const DEFAULT_RESEND_FROM = "MiniLearners <onboarding@resend.dev>";

function respond(status, message) {
  return new Response(JSON.stringify({ message }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function verifySignature(rawBody, header, secret) {
  if (!header) return { valid: false, reason: "signature_header_missing" };
  if (!secret) return { valid: false, reason: "secret_missing" };

  const parts = Object.fromEntries(
    header.split(",").map((part) => {
      const index = part.indexOf("=");
      return index < 0
        ? ["", ""]
        : [part.slice(0, index).trim(), part.slice(index + 1).trim()];
    })
  );

  const timestamp = parts.t;
  const signature = parts.v1;

  if (!timestamp || !signature) {
    return { valid: false, reason: "signature_format_invalid" };
  }
  if (!/^\d+$/.test(timestamp)) {
    return { valid: false, reason: "timestamp_invalid" };
  }
  if (!/^[a-f0-9]{64}$/i.test(signature)) {
    return { valid: false, reason: "signature_length_or_format_invalid" };
  }

  const seconds = Number(timestamp);
  const difference = Math.abs(Date.now() / 1000 - seconds);
  if (!Number.isFinite(seconds) || difference > 300) {
    return { valid: false, reason: "timestamp_outside_5_minute_window" };
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(signature, "hex");
  const valid = a.length === b.length && crypto.timingSafeEqual(a, b);

  return { valid, reason: valid ? "signature_valid" : "signature_mismatch" };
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

async function getExistingActivation(supabaseUrl, serviceKey, saleId) {
  const url = new URL(`${supabaseUrl}/rest/v1/activation_codes`);
  url.searchParams.set("select", "id,status");
  url.searchParams.set("provider", "eq.gumroad");
  url.searchParams.set("external_order_id", `eq.${saleId}`);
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

async function createActivation(supabaseUrl, serviceKey, saleId, buyerEmail) {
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
      provider: "gumroad",
      external_order_id: saleId,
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
    throw new Error("Supabase did not return the new activation record ID");
  }

  return { duplicate: false, id: rows[0].id, code, expiresAt };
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
    throw new Error(`Could not remove unsent activation record (${response.status})`);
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
          <p>Sign in to the MiniLearners Creator Studio app using the same email address used for your purchase, then enter this code in the activation section.</p>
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
  console.info("Gumroad webhook request received:", request.method);

  if (request.method !== "POST") {
    return respond(405, "Method not allowed");
  }

  const secret = process.env.GUMROAD_PING_SECRET;
  const token = process.env.GUMROAD_ACCESS_TOKEN;
  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "").replace(/\/$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const resendApiKey = process.env.RESEND_API_KEY;
  const resendFrom = process.env.RESEND_FROM_EMAIL || DEFAULT_RESEND_FROM;

  console.info("Gumroad webhook configuration:", {
    secretConfigured: Boolean(secret),
    accessTokenConfigured: Boolean(token),
    supabaseUrlConfigured: Boolean(supabaseUrl),
    serviceRoleConfigured: Boolean(serviceKey),
    resendKeyConfigured: Boolean(resendApiKey),
    resendFromConfigured: Boolean(resendFrom),
  });

  if (!secret || !token || !supabaseUrl || !serviceKey || !resendApiKey) {
    console.error("Missing required server configuration for activation issuance.");
    return respond(500, "Server configuration error");
  }

  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-gumroad-signature");
    console.info("Gumroad signature header received:", Boolean(signature));

    const verification = verifySignature(rawBody, signature, secret);
    console.info("Gumroad signature verification:", verification.reason);
    if (!verification.valid) {
      return respond(401, "Invalid notification signature");
    }

    const params = new URLSearchParams(rawBody);
    const saleId = params.get("sale_id");
    const event = params.get("resource_name") || "sale";

    console.info("Gumroad ping parsed:", {
      saleIdPresent: Boolean(saleId),
      event,
      testPing: params.get("test") === "true",
    });

    if (!saleId) return respond(200, "No sale ID; nothing to process");
    if (event !== "sale") {
      return respond(200, "Non-sale event received; no activation performed");
    }

    const saleUrl = new URL(
      `https://api.gumroad.com/v2/sales/${encodeURIComponent(saleId)}`
    );
    saleUrl.searchParams.set("access_token", token);

    const saleResponse = await fetch(saleUrl);
    const saleResult = await saleResponse.json().catch(() => ({}));

    if (!saleResponse.ok || !saleResult.success || !saleResult.sale) {
      console.error("Gumroad sale verification failed:", saleResponse.status);
      return respond(502, "Could not verify sale");
    }

    const sale = saleResult.sale;
    const actualProductId = String(sale.product_id ?? "");
    const productMatches = actualProductId.trim() === PRODUCT_ID.trim();

    console.info("Product ID character check:", {
      expectedLength: PRODUCT_ID.length,
      actualLength: actualProductId.length,
      expectedJson: JSON.stringify(PRODUCT_ID),
      actualJson: JSON.stringify(actualProductId),
    });

    console.info("Gumroad sale verified against API:", {
      saleIdMatches: String(sale.id) === saleId,
      productMatches,
      expectedProductId: PRODUCT_ID,
      actualProductId: actualProductId || "MISSING",
      emailPresent: Boolean(sale.email),
      refunded: Boolean(sale.refunded),
      partiallyRefunded: Boolean(sale.partially_refunded),
      chargedBack: Boolean(sale.chargedback),
      disputed: Boolean(sale.disputed),
    });

    if (String(sale.id) !== saleId || !productMatches) {
      return respond(200, "Sale does not match Full Access product");
    }

    if (
      sale.refunded ||
      sale.partially_refunded ||
      sale.chargedback ||
      (sale.disputed && !sale.dispute_won)
    ) {
      return respond(200, "Refunded or disputed sale; no activation");
    }

    const buyerEmail = normalizeEmail(sale.email);
    if (!buyerEmail || !buyerEmail.includes("@")) {
      console.error("Verified Gumroad sale has no usable buyer email.");
      return respond(422, "Buyer email unavailable");
    }

    const existing = await getExistingActivation(supabaseUrl, serviceKey, saleId);
    if (existing.length > 0) {
      console.info("Activation already exists for verified Gumroad sale:", {
        saleId,
        status: existing[0].status,
      });
      return respond(200, "Activation already issued for this sale");
    }

    const activation = await createActivation(
      supabaseUrl,
      serviceKey,
      saleId,
      buyerEmail
    );

    if (activation.duplicate) {
      return respond(200, "Activation already issued for this sale");
    }

    try {
      const emailResult = await sendActivationEmail(
        resendApiKey,
        resendFrom,
        buyerEmail,
        activation.code,
        activation.expiresAt
      );

      console.info("Activation email accepted by Resend:", {
        saleId,
        emailId: emailResult.id || null,
      });
    } catch (emailError) {
      try {
        await deleteActivation(supabaseUrl, serviceKey, activation.id);
        console.warn("Removed activation record because email was not sent:", saleId);
      } catch (cleanupError) {
        console.error("CRITICAL: email failed and activation cleanup failed:", {
          saleId,
          cleanupMessage: cleanupError.message,
        });
      }
      throw emailError;
    }

    return respond(200, "Purchase verified. Activation code created and email accepted.");
  } catch (error) {
    console.error("Gumroad webhook processing failed:", error);
    return respond(500, "Webhook processing failed");
  }
};
