
export default async function handler(req, res) {
  // Only allow GET requests
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const lastName = req.query.last_name?.trim();

    if (!lastName) {
      return res.status(400).json({
        error: "Please provide a last_name parameter",
      });
    }

    // Get credentials from Vercel environment variables
    const username = process.env.PDGA_USERNAME;
    const password = process.env.PDGA_PASSWORD;

    if (!username || !password) {
      throw new Error("PDGA credentials are missing");
    }

    // Log in to PDGA
    const loginResponse = await fetch(
      "https://api.pdga.com/services/json/user/login",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      }
    );

    const loginText = await loginResponse.text();

    if (!loginResponse.ok) {
      return res.status(502).json({
        error: "PDGA login failed",
        status: loginResponse.status,
        details: loginText,
      });
    }

    // Capture the PDGA session cookie
    const cookieHeaders =
      typeof loginResponse.headers.getSetCookie === "function"
        ? loginResponse.headers.getSetCookie()
        : [loginResponse.headers.get("set-cookie")].filter(Boolean);

    const pdgaCookie = cookieHeaders
      .map((cookie) => cookie.split(";")[0])
      .join("; ");

    if (!pdgaCookie) {
      return res.status(502).json({
        error: "PDGA login returned no session cookie",
      });
    }

    // Search PDGA players
    const url = new URL(
      "https://api.pdga.com/services/json/players"
    );

    url.searchParams.set("last_name", lastName);

    const response = await fetch(url, {
      headers: {
        Cookie: pdgaCookie,
      },
    });

    const responseText = await response.text();

    if (!response.ok) {
      return res.status(response.status).json({
        error: "PDGA player search failed",
        details: responseText,
      });
    }

    try {
      return res.status(200).json(JSON.parse(responseText));
    } catch {
      return res.status(502).json({
        error: "PDGA returned invalid JSON",
      });
    }

  } catch (error) {
    console.error("PDGA server error:", error.message);

    return res.status(500).json({
      error: error.message,
    });
  }
}
