// Vercel Serverless Function - proxy to Airtable
// The token is stored as environment variable, never exposed to the client

const BASE = "appNZ83jkxz5JQgEE";
const API_URL = `https://api.airtable.com/v0/${BASE}`;

export default async function handler(req, res) {
  // CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const TOKEN = process.env.AIRTABLE_TOKEN;
  if (!TOKEN) {
    return res.status(500).json({ error: "Token not configured" });
  }

  const { table, recordId, filterByFormula, offset } = req.query;
  
  if (!table) {
    return res.status(400).json({ error: "Missing table parameter" });
  }

  try {
    let url = `${API_URL}/${table}`;
    
    if (recordId) {
      url += `/${recordId}`;
    }

    const params = new URLSearchParams();
    if (filterByFormula) params.append("filterByFormula", filterByFormula);
    if (offset) params.append("offset", offset);
    
    const queryString = params.toString();
    if (queryString && !recordId) url += `?${queryString}`;

    const options = {
      method: req.method,
      headers: {
        "Authorization": `Bearer ${TOKEN}`,
        "Content-Type": "application/json"
      }
    };

    if (req.method === "POST" || req.method === "PATCH") {
      options.body = JSON.stringify(req.body);
    }

    const response = await fetch(url, options);
    const data = await response.json();
    
    return res.status(response.status).json(data);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
