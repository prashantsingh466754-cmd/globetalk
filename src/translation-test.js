import { supabase } from "./supabaseClient";

const testMessages = [
  "tum kaise ho? aaj kya kar rahe ho",
  "main india se hoon aur mujhe naye logon se milna pasand hai",
  "kya tumne lunch kar liya",
  "main abhi thoda busy hoon baad mein baat karte hain",
  "tumhara naam kya hai aur tum kis country se ho",
  "aaj mausam bahut accha hai",
  "main kal tumse baat karunga",
  "kya tum meri help kar sakte ho",
  "mujhe English seekhni hai",
  "tumse milkar accha laga",
  "main abhi ghar par hoon",
  "tum kya kaam karte ho",
  "kya tumne dinner kar liya",
  "main thodi der mein online aaunga",
  "aaj mera din bahut busy tha",
  "please mujhe thoda time do",
  "main tumhara wait kar raha hoon",
  "koi baat nahi, sab theek ho jayega",
  "tum tension mat lo",
  "kal hum phir baat karenge",
  "ye sunkar mujhe bahut khushi hui",
  "sach mein? mujhe yakeen nahi ho raha",
  "yaar, aaj mera mood bahut accha hai",
  "mujhe tumhari baat samajh nahi aayi",
  "please seedhe point par aao",
  "main mazaak kar raha tha",
  "tumne kamaal kar diya",
  "ye bahut frustrating hai",
  "mujhe is baat se bura laga",
  "chalo, koi problem nahi",
  "main ek software developer hoon",
  "mera app React aur Supabase par bana hai",
  "API request fail ho rahi hai",
  "database mein data save nahi ho raha",
  "is bug ko fix kaise karenge",
  "frontend aur backend dono ready hain",
  "server abhi response nahi de raha",
  "please code ko deploy kar do",
  "user authentication properly kaam karna chahiye",
  "real-time messages update nahi ho rahe",
  "agar mujhe time mila to main kal aaunga",
  "woh keh raha tha ki usne kaam complete kar diya",
  "maine use message kiya tha lekin reply nahi aaya",
  "tum jitna soch rahe ho, situation utni buri nahi hai",
  "main chahta hoon ki hamara app duniya bhar mein popular ho",
  "usne kaha ki woh shayad agle hafte India aayega",
  "₹2 lakh per month meri expected income hai",
  "mere paas abhi budget kam hai, lekin main try karunga",
  "agar translation galat hui to user confuse ho sakta hai",
  "message ka meaning same rehna chahiye, words natural hone chahiye"
];

const wait = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export async function runTranslationTests(receiverId) {
  if (!receiverId) {
    throw new Error("Recipient profile ID is required.");
  }

  const results = [];

  console.log("Starting 50 translation tests...");

  for (let i = 0; i < testMessages.length; i++) {
    const original = testMessages[i];
    const startedAt = Date.now();

    try {
      const { data, error } = await supabase.functions.invoke(
        "translate-message",
        {
          body: {
            text: original,
            sourceLanguage: "auto",
            receiverId
          }
        }
      );

      if (error) throw error;
      if (!data?.translatedText) {
        throw new Error(data?.error || "Translation missing");
      }

      results.push({
        test: i + 1,
        status: "PASS",
        original,
        translated: data.translatedText,
        targetLanguage: data.targetLanguage,
        seconds: ((Date.now() - startedAt) / 1000).toFixed(1)
      });
    } catch (error) {
      results.push({
        test: i + 1,
        status: "FAIL",
        original,
        translated: "",
        error: error.message || "Unknown error"
      });
    }

    console.log(`Test ${i + 1}/50: ${results[i].status}`);
    await wait(500);
  }

  console.table(
    results.map(({ test, status, original, translated, seconds, error }) => ({
      test, status, original, translated, seconds, error
    }))
  );

  console.log(
    `Finished: ${results.filter(r => r.status === "PASS").length}/50 passed`
  );

  return results;
}