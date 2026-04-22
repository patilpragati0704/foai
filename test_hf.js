import { HfInference } from "@huggingface/inference";
const origFetch = global.fetch;
global.fetch = async (url, options) => {
  console.log("FETCH URL:", url);
  return await origFetch(url, options);
};

// Replaced hardcoded token with environment variable mapping as requested.
const client = new HfInference(import.meta.env.VITE_HF_API_KEY);
console.log("Checking textToImage...");
try {
  const res = await client.textToImage({
    model: "stabilityai/stable-diffusion-xl-base-1.0",
    inputs: "a car"
  });
  console.log("Success. Blob size:", res.size);
} catch (e) {
  console.error("Error:", e);
}
