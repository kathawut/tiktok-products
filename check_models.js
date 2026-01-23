// check_models.js
const { GoogleGenerativeAI } = require("@google/generative-ai");

// ⚠️ ใส่ API KEY ของคุณตรงนี้
const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
    console.error("Please export GEMINI_API_KEY in your environment");
    require('dotenv').config({ path: '.env.local' });
}

// Fallback if dotenv didn't work directly (e.g. running just with node) or use hardcoded if prefer
const finalKey = process.env.GEMINI_API_KEY || "AIzaSyAdmTz7vGlSCXkYAym7wxCpgZalRob8YdY";

const genAI = new GoogleGenerativeAI(finalKey);

async function listModels() {
    try {
        // ยิง Request ไปถาม Google ว่ามี Model อะไรให้ใช้บ้าง
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models?key=${finalKey}`
        );
        const data = await response.json();

        console.log("=== รายชื่อ Model ที่คุณใช้ได้ ===");
        if (data.models) {
            data.models.forEach((m) => {
                // โชว์เฉพาะ Model ที่ใช้ generateContent ได้
                if (m.supportedGenerationMethods.includes("generateContent")) {
                    console.log(`✅ ${m.name.replace('models/', '')}`);
                }
            });
        } else {
            console.log("❌ ไม่พบ Model (เช็ค API Key หรือ Billing)");
            console.log(data);
        }
    } catch (error) {
        console.error("Error:", error);
    }
}

listModels();
