import { supabase } from "./supabaseClient";

export async function getAccessToken() {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    console.error("Session error:", error.message);
    return;
  }

  const token = data.session?.access_token;

  if (!token) {
    console.log("No active login session found.");
    return;
  }

  console.log("Login session found. Token is ready.");
  return token;
}