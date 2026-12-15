import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "https://turkorientalgifts.com",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json"
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: cors });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const body = await req.json();
    const caseNumber = typeof body.case_number === "string" ? body.case_number.trim().toUpperCase() : "";
    const accessToken = typeof body.access_token === "string" ? body.access_token.trim() : "";
    if (!/^(?:MTA|TOG)-\d{4}-\d{6}$/.test(caseNumber) || !/^[a-f0-9]{48}$/.test(accessToken)) {
      return json({ error: "Case number or private access code is incorrect." }, 400);
    }
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(accessToken));
    const hashHex = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } }
    );
    const { data, error } = await supabase.from("customer_cases")
      .select("case_number,status,issue_type,created_at,updated_at,resolution_summary")
      .eq("case_number", caseNumber)
      .eq("access_token_hash", hashHex)
      .maybeSingle();
    if (error) throw error;
    if (!data) return json({ error: "Case number or private access code is incorrect." }, 404);
    return json({ case: data });
  } catch (_error) {
    return json({ error: "We could not check the case right now. Please try again later." }, 500);
  }
});
