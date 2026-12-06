import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

function SupabaseTest() {
  const [status, setStatus] = useState("Testing connection...");

  useEffect(() => {
    async function testConnection() {
      try {
        const { error } = await supabase
          .from("profiles")
          .select("id")
          .limit(1);

        if (error) {
          throw error;
        }

        setStatus("Supabase connection successful!");
      } catch (error) {
        console.error("Supabase error:", error.message);
        setStatus("Connection error: " + error.message);
      }
    }

    testConnection();
  }, []);

  return (
    <div style={{ padding: "30px", color: "white" }}>
      <h2>GlobeTalk Database Test</h2>
      <p>{status}</p>
    </div>
  );
}

export default SupabaseTest;