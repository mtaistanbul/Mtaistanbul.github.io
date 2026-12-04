import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "https://mtaistanbul.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json"
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: cors });

const clean = (v: unknown, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const body = await req.json();
    const email = clean(body.email, 254).toLowerCase();
    const order = clean(body.order_number, 80);
    const country = clean(body.country, 80);
    const issue = clean(body.issue_type, 100);
    const description = clean(body.description, 3000);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !country || !issue || description.length < 10) {
      return json({ error: "Please provide a valid email, destination, issue and a description of at least 10 characters." }, 400);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } }
    );

    const tokenBytes = crypto.getRandomValues(new Uint8Array(24));
    const accessToken = Array.from(tokenBytes, b => b.toString(16).padStart(2, "0")).join("");
    const tokenHash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(accessToken));
    const hashHex = Array.from(new Uint8Array(tokenHash), b => b.toString(16).padStart(2, "0")).join("");
    const { data: seqData, error: seqError } = await supabase.rpc("next_customer_case_number");
    if (seqError) throw seqError;
    const caseNumber = `MTA-${new Date().getUTCFullYear()}-${String(seqData).padStart(6, "0")}`;

    const { error } = await supabase.from("customer_cases").insert({
      case_number: caseNumber,
      order_number: order || null,
      customer_email: email,
      destination_country: country,
      issue_type: issue,
      description,
      access_token_hash: hashHex
    });
    if (error) throw error;

    return json({
      case_number: caseNumber,
      access_token: accessToken,
      status: "received",
      message: "Your request has been received. Save your case number and private access code to check its status."
    }, 201);
  } catch (_error) {
    return json({ error: "We could not create your case right now. Please contact customer care by email." }, 500);
  }
});
