
import express from "express";

const app = express();
const PORT = 3001;

let pdgaCookie = null;

// Log in to PDGA and capture the session cookie
async function loginToPDGA() {
  const username = process.env.PDGA_USERNAME;
  const password = process.env.PDGA_PASSWORD;

  if (!username || !password) {
    throw new Error("PDGA_USERNAME or PDGA_PASSWORD is missing");
  }

  const response = await fetch(
    "https://api.pdga.com/services/json/user/login",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, password }),
    }
  );

  const responseText = await response.text();

  if (!response.ok) {
    throw new Error(`PDGA login failed: ${response.status} ${responseText}`);
  }

  // Capture cookies returned by PDGA
  const cookieHeaders =
    typeof response.headers.getSetCookie === "function"
      ? response.headers.getSetCookie()
      : [response.headers.get("set-cookie")].filter(Boolean);

  pdgaCookie = cookieHeaders
    .map((cookie) => cookie.split(";")[0])
    .join("; ");

  if (!pdgaCookie) {
    throw new Error(
      "PDGA login succeeded, but no session cookie was returned."
    );
  }

  console.log("PDGA login successful");
}

// Ensure we have an authenticated session
async function getSession() {
  if (!pdgaCookie) {
    await loginToPDGA();
  }

  return pdgaCookie;
}

// Search PDGA players by last name
app.get("/api/pdga", async (req, res) => {
  try {
    const lastName = req.query.last_name?.trim();

    if (!lastName) {
      return res.status(400).json({
        error: "Please provide a last_name parameter",
      });
    }

    const cookie = await getSession();

    const url = new URL(
      "https://api.pdga.com/services/json/players"
    );

    url.searchParams.set("last_name", lastName);

    let response = await fetch(url, {
      headers: {
        Cookie: cookie,
      },
    });

    // If the session expired, log in again and retry once
    if (response.status === 401 || response.status === 403) {
      pdgaCookie = null;
      const newCookie = await getSession();

      response = await fetch(url, {
        headers: {
          Cookie: newCookie,
        },
      });
    }

    const responseText = await response.text();

    if (!response.ok) {
      return res.status(response.status).json({
        error: "PDGA player search failed",
        details: responseText,
      });
    }

    try {
      return res.json(JSON.parse(responseText));
    } catch {
      return res.status(502).json({
        error: "PDGA returned a response that was not valid JSON",
      });
    }
  } catch (error) {
    console.error("PDGA server error:", error.message);

    return res.status(500).json({
      error: error.message,
    });
  }
});

console.log("Starting PDGA Express server...");

const server = app.listen(PORT, () => {
  console.log(`PDGA server running on port ${PORT}`);
});

server.on("close", () => {
  console.log("PDGA Express server closed");
});

server.on("error", (err) => {
  console.error("PDGA Express server error:", err);
});