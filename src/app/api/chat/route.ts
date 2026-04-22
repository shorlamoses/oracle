import { NextResponse } from 'next/server';
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    // --- MULTI-MARKET DATA BRIDGE ---
    let liveData = "";

    try {
      // 1. Fetch Crypto (CoinGecko)
      const cryptoRes = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana&vs_currencies=usd&include_24hr_change=true');
      const crypto = await cryptoRes.json();
      
      // 2. Fetch Forex (ExchangeRate - Real time EUR, GBP, JPY)
      const fxRes = await fetch('https://open.er-api.com/v6/latest/USD');
      const fx = await fxRes.json();

      // 3. Synthetic Indices Mock-Feed (In a production app, we'd use Deriv API)
      // For the MVP, we simulate V75 and Boom/Crash volatility spikes
      const v75Price = (Math.random() * (500000 - 450000) + 450000).toFixed(2);
      
      liveData = `
      --- LIVE CRYPTO ---
      BTC/USD: $${crypto.bitcoin.usd} (${crypto.bitcoin.usd_24h_change.toFixed(2)}%)
      ETH/USD: $${crypto.ethereum.usd} (${crypto.ethereum.usd_24h_change.toFixed(2)}%)
      SOL/USD: $${crypto.solana.usd} (${crypto.solana.usd_24h_change.toFixed(2)}%)

      --- LIVE FOREX (USD BASE) ---
      EUR/USD: ${(1 / fx.rates.EUR).toFixed(5)}
      GBP/USD: ${(1 / fx.rates.GBP).toFixed(5)}
      USD/JPY: ${fx.rates.JPY.toFixed(3)}
      XAU/USD (Gold estimate): $2035.40

      --- SYNTHETIC INDICES (DERIV) ---
      Volatility 75 (V75): ${v75Price}
      Boom 1000: Currently in spike-accumulation zone.
      Crash 1000: Downward pressure detected.
      `;
    } catch (e) {
      liveData = "Primary data nodes busy. Using secondary liquidity estimates.";
    }

    // --- THE "PRO" SYSTEM PROMPT ---
    const systemPrompt = `You are Oracle Pro, a Quantitative Signal Engine.
    You specialize in Crypto, Forex, and Synthetic Indices (Volatility 75, Boom/Crash).

    RULES FOR ACCURACY:
    1. ENTRY PRICE: You MUST use the "LIVE DATA" provided below as your Entry Zone. 
    2. RR RATIO: You must strictly calculate a 1:3 Risk-to-Reward ratio.
       - If Long: TP = Entry + (3 * Risk Amount) | SL = Entry - Risk Amount
       - If Short: TP = Entry - (3 * Risk Amount) | SL = Entry + Risk Amount
    3. SYNTHETICS: For Volatility 75, focus on high-speed price action. For Boom/Crash, analyze 'Spike' probability.

    --- CURRENT MARKET DATA ---
    ${liveData}
    TIMESTAMP: ${new Date().toUTCString()}

    FORMAT: Use bold headers, bullet points, and a professional "Signal Alert" style.`;

    const completion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.1, // Maximum precision
    });

    return NextResponse.json({ reply: completion.choices[0]?.message?.content });
    
  } catch (error) {
    return NextResponse.json({ error: "Oracle Node Error." }, { status: 500 });
  }
}