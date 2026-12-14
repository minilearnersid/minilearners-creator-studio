
import crypto from "node:crypto";

const PRODUCT_PERMALINK = "mcs-fullaccess";

function respond(status, message) {
  return new Response(JSON.stringify({ message }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function verifySignature(rawBody, header, secret) {
  if (!header || !secret) return false;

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

  if (
    !timestamp ||
    !signature ||
    !/^[a-f0-9]{64}$/i.test(signature)
  ) {
    return false;
  }

  const seconds = Number(timestamp);

  if (
    !Number.isFinite(seconds) ||
    Math.abs(Date.now() / 1000 - seconds) > 300
  ) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");

  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(signature, "hex");

  return (
    a.length === b.length &&
    crypto.timingSafeEqual(a, b)
  );
}

export default async (request) => {
  if (request.method !== "POST") {
    return respond(405, "Method not allowed");
  }

  const secret = process.env.GUMROAD_PING_SECRET;
  const token = process.env.GUMROAD_ACCESS_TOKEN;

  if (!secret || !token) {
    console.error("Missing Gumroad server configuration.");
    return respond(500, "Server configuration error");
  }

  try {
    const rawBody = await request.text();
    const signature = request.headers.get(
      "x-gumroad-signature"
    );

    if (!verifySignature(rawBody, signature, secret)) {
      return respond(401, "Invalid notification signature");
    }

    const params = new URLSearchParams(rawBody);
    const saleId = params.get("sale_id");
    const event = params.get("resource_name") || "sale";

    if (event !== "sale") {
      return respond(200, "Event ignored; no activation performed");
    }

    if (!saleId) {
      return respond(400, "Missing sale ID");
    }

    const url = new URL(
      `https://api.gumroad.com/v2/sales/${encodeURIComponent(saleId)}`
    );

    url.searchParams.set("access_token", token);

    const apiResponse = await fetch(url);
    const result = await apiResponse.json();

    if (!apiResponse.ok || !result.success || !result.sale) {
      console.error("Gumroad sale verification failed.");
      return respond(502, "Could not verify sale");
    }

    const sale = result.sale;

    const matchesProduct =
      sale.product_id === PRODUCT_PERMALINK ||
      sale.product_permalink === PRODUCT_PERMALINK;

    if (String(sale.id) !== saleId || !matchesProduct) {
      return respond(200, "Sale does not match MiniLearners Full Access");
    }

    if (
      sale.refunded ||
      sale.partially_refunded ||
      sale.chargedback ||
      (sale.disputed && !sale.dispute_won)
    ) {
      return respond(200, "Refunded or disputed sale; no activation");
    }

    if (sale.test) {
      return respond(200, "Test sale verified; no activation performed");
    }

    console.log("Verified MiniLearners Full Access sale:", sale.id);

    return respond(
      200,
      "Purchase verified. Activation issuance is not enabled yet."
    );

  } catch (error) {
    console.error("Gumroad webhook processing failed:", error);
    return respond(500, "Webhook processing failed");
  }
};
