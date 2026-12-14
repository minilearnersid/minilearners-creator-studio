
import crypto from "node:crypto";

const PRODUCT_ID = "uytul";

function respond(status, message) {
  return new Response(JSON.stringify({ message }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function verifySignature(rawBody, header, secret) {
  if (!header) {
    return { valid: false, reason: "signature_header_missing" };
  }

  if (!secret) {
    return { valid: false, reason: "secret_missing" };
  }

  const parts = Object.fromEntries(
    header.split(",").map((part) => {
      const index = part.indexOf("=");

      return index < 0
        ? ["", ""]
        : [
            part.slice(0, index).trim(),
            part.slice(index + 1).trim(),
          ];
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
    console.warn("Gumroad signature timestamp rejected:", {
      differenceSeconds: Math.round(difference),
    });

    return { valid: false, reason: "timestamp_outside_5_minute_window" };
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");

  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(signature, "hex");

  const valid =
    a.length === b.length &&
    crypto.timingSafeEqual(a, b);

  return {
    valid,
    reason: valid ? "signature_valid" : "signature_mismatch",
  };
}

export default async (request) => {
  console.info("Gumroad webhook request received:", request.method);

  if (request.method !== "POST") {
    return respond(405, "Method not allowed");
  }

  const secret = process.env.GUMROAD_PING_SECRET;
  const token = process.env.GUMROAD_ACCESS_TOKEN;

  console.info("Gumroad webhook configuration:", {
    secretConfigured: Boolean(secret),
    accessTokenConfigured: Boolean(token),
  });

  if (!secret || !token) {
    console.error("Missing Gumroad server configuration.");
    return respond(500, "Server configuration error");
  }

  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-gumroad-signature");

    console.info("Gumroad signature header received:", Boolean(signature));

    const verification = verifySignature(
      rawBody,
      signature,
      secret
    );

    console.info("Gumroad signature verification:", verification.reason);

    if (!verification.valid) {
      return respond(401, "Invalid notification signature");
    }

    const params = new URLSearchParams(rawBody);
    const saleId = params.get("sale_id");
    const event = params.get("resource_name") || "sale";

    if (!saleId) {
      return respond(200, "No sale ID; nothing to process");
    }

    if (event !== "sale") {
      return respond(200, "Non-sale event received; no activation performed");
    }

    const url = new URL(
      `https://api.gumroad.com/v2/sales/${encodeURIComponent(saleId)}`
    );

    url.searchParams.set("access_token", token);

    const apiResponse = await fetch(url);
    const result = await apiResponse.json();

    if (!apiResponse.ok || !result.success || !result.sale) {
      console.error("Gumroad sale verification failed:", apiResponse.status);
      return respond(502, "Could not verify sale");
    }

    const sale = result.sale;

    if (String(sale.id) !== saleId || sale.product_id !== PRODUCT_ID) {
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

    console.info("Verified Full Access sale:", sale.id);

    return respond(
      200,
      "Purchase verified. Activation issuance is not enabled yet."
    );

  } catch (error) {
    console.error("Gumroad webhook processing failed:", error);
    return respond(500, "Webhook processing failed");
  }
};
