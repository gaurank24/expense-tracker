import { createClient } from "@supabase/supabase-js";
import { existsSync, readFileSync } from "node:fs";

function loadEnvFile(path) {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index === -1) continue;
    const key = trimmed.slice(0, index);
    const value = trimmed.slice(index + 1).replace(/^["']|["']$/g, "");
    process.env[key] ??= value;
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const email = process.env.DEMO_ADMIN_EMAIL ?? "gaurank@gmail.com";
const password = process.env.DEMO_ADMIN_PASSWORD ?? "ChangeMe123!";
const fullName = process.env.DEMO_ADMIN_FULL_NAME ?? "Demo Super Admin";

if (!url || !publishableKey) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are required.");
}

const supabase = createClient(url, publishableKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

let data;
let error;

try {
  const result = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName }
    }
  });
  data = result.data;
  error = result.error;
} catch (caught) {
  console.error("");
  console.error("Could not reach Supabase Auth.");
  console.error("Check your internet connection and NEXT_PUBLIC_SUPABASE_URL in .env.local, then run npm run seed:admin again.");
  throw caught;
}

if (error && !error.message.toLowerCase().includes("already")) {
  if (error.status === 429 || error.code === "over_email_send_rate_limit") {
    console.log("");
    console.log("Supabase email rate limit was reached for signup emails.");
    console.log("The auth user may already exist. Stop retrying signup for now.");
    console.log("");
    console.log("Run this SQL in Supabase SQL Editor to attach the existing auth user to Super Admin:");
    console.log("");
    printLookupSql();
    process.exit(0);
  }
  throw error;
}

const userId = data.user?.id;

console.log("");
if (userId) {
  console.log(`Created or found signup user: ${email}`);
  console.log("");
  console.log("Now run this SQL in Supabase SQL Editor to make the user Super Admin:");
  console.log("");
  console.log(`insert into public.profiles (auth_user_id, full_name, email, role_id, status)
select '${userId}'::uuid, '${fullName.replaceAll("'", "''")}', '${email.replaceAll("'", "''")}', r.id, 'active'
from public.roles r
where r.slug = 'super-admin'
on conflict (auth_user_id) do update
set full_name = excluded.full_name,
    email = excluded.email,
    role_id = excluded.role_id,
    status = 'active';`);
} else {
  console.log(`Signup did not return a user id for ${email}.`);
  console.log("");
  console.log("Create or inspect the user in Supabase Dashboard > Authentication > Users, then run:");
  console.log("");
  printLookupSql();
}
console.log("");
console.log("If email confirmation is enabled, confirm the user in Supabase Auth or via email before logging in.");

function printLookupSql() {
  console.log(`do $$
declare
  admin_email text := '${email.replaceAll("'", "''")}';
  admin_full_name text := '${fullName.replaceAll("'", "''")}';
  admin_auth_user_id uuid;
  super_admin_role_id uuid;
begin
  select id into admin_auth_user_id
  from auth.users
  where email = admin_email
  limit 1;

  if admin_auth_user_id is null then
    raise exception 'No auth.users row found for %. Create the user in Supabase Auth first, or wait for the email rate limit to reset.', admin_email;
  end if;

  select id into super_admin_role_id
  from public.roles
  where slug = 'super-admin'
  limit 1;

  insert into public.profiles (auth_user_id, full_name, email, role_id, status)
  values (admin_auth_user_id, admin_full_name, admin_email, super_admin_role_id, 'active')
  on conflict (auth_user_id) do update
  set full_name = excluded.full_name,
      email = excluded.email,
      role_id = excluded.role_id,
      status = 'active';
end $$;`);
}
