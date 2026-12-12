// The AI key is injected at deploy time, so it lives only in the deployed
// bundle and never in the repository. Rotate it after the event.
import { writeFileSync } from "node:fs";

const key = process.env.GROQ_API_KEY || "";
writeFileSync("public/config.js", `window.ARDHAM_GROQ_KEY = ${JSON.stringify(key)};\n`);
console.log(`config.js written (key present: ${Boolean(key)})`);
