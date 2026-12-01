import { createSign } from "node:crypto";

const REQUIRED_MESSAGE = "This field is required.";
const INVALID_VALUE_MESSAGE = "Please enter a valid value.";
const INVALID_EMAIL_MESSAGE = "Please enter a valid email address.";
const COMPLETE_MESSAGE = "Please complete all required fields.";

const PROGRAM_STUDI = new Set([
  "Accounting Analytics and Business Intelligence",
  "Auditing",
  "Sustainability Accounting",
  "Taxation",
  "Beauty and Health Business",
  "Communication and Public Relations",
  "Digital Business and Marketing",
  "Entertainment and Creative Industry",
  "Finance and Venture Capital",
  "Clinical Psychology",
  "Educational and Developmental Psychology",
  "Industrial/Organizational Psychology",
  "Data Analytics and Artificial Intelligence",
  "Data Warehousing and business Intelligence",
  "Machine Learning and Deep Learning",
  "Blockchain Technology",
  "Mobile Application Development",
  "Web Application Development",
  "Digital Bank and Fintech Industry",
  "Digital Service Management",
  "IT Strategy and Governance",
]);

const PHONE_PATTERN = /^[+\-\s0-9]{11,}$/;
const EMAIL_PATTERN = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

type Pendaftaran = {
  name: string;
  email: string;
  phone_number: string;
  attr_1: string;
  attr_2: string;
  utm_source?: string;
  utm_medium?: string;
  utm_term?: string;
  utm_campaign?: string;
  utm_content?: string;
};

function text(value: unknown, maxLength: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function validate(input: unknown): { ok: true; data: Pendaftaran } | { ok: false; error: string } {
  if (typeof input !== "object" || input === null) {
    return { ok: false, error: COMPLETE_MESSAGE };
  }

  const body = input as Record<string, unknown>;
  const data: Pendaftaran = {
    name: text(body.name, 200),
    email: text(body.email, 320),
    phone_number: text(body.phone_number, 50),
    attr_1: text(body.attr_1, 300),
    attr_2: text(body.attr_2, 200),
    utm_source: text(body.utm_source, 200),
    utm_medium: text(body.utm_medium, 200),
    utm_term: text(body.utm_term, 200),
    utm_campaign: text(body.utm_campaign, 200),
    utm_content: text(body.utm_content, 200),
  };

  if (!data.name) return { ok: false, error: REQUIRED_MESSAGE };
  if (!data.email) return { ok: false, error: REQUIRED_MESSAGE };
  if (!EMAIL_PATTERN.test(data.email)) return { ok: false, error: INVALID_EMAIL_MESSAGE };
  if (!data.phone_number) return { ok: false, error: REQUIRED_MESSAGE };
  if (!PHONE_PATTERN.test(data.phone_number)) return { ok: false, error: INVALID_VALUE_MESSAGE };
  if (!data.attr_1) return { ok: false, error: REQUIRED_MESSAGE };
  if (!data.attr_2) return { ok: false, error: REQUIRED_MESSAGE };
  if (!PROGRAM_STUDI.has(data.attr_2)) return { ok: false, error: INVALID_VALUE_MESSAGE };

  return { ok: true, data };
}

function base64Url(input: Buffer | string): string {
  return Buffer.from(input).toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

async function getAccessToken(): Promise<string | null> {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!email || !privateKey) return null;

  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64Url(
    JSON.stringify({
      iss: email,
      scope: "https://www.googleapis.com/auth/spreadsheets",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    }),
  );

  const unsigned = `${header}.${claims}`;
  const signer = createSign("RSA-SHA256");
  signer.update(unsigned);
  signer.end();
  const signature = base64Url(signer.sign(privateKey));
  const assertion = `${unsigned}.${signature}`;

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });

  if (!response.ok) return null;

  const payload = (await response.json()) as { access_token?: string };
  return payload.access_token ?? null;
}

async function appendRow(data: Pendaftaran): Promise<{ ok: true } | { ok: false; error: string }> {
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  const sheetName = process.env.GOOGLE_SHEETS_SHEET_NAME || "Pendaftaran";

  if (!spreadsheetId) return { ok: false, error: "Spreadsheet belum dikonfigurasi." };

  const accessToken = await getAccessToken();
  if (!accessToken) return { ok: false, error: "Service account belum dikonfigurasi." };

  const row = [
    new Date().toISOString(),
    data.name,
    data.email,
    data.phone_number,
    data.attr_1,
    data.attr_2,
    "start.uniji.ac.id clone",
    data.utm_source ?? "",
    data.utm_medium ?? "",
    data.utm_term ?? "",
    data.utm_campaign ?? "",
    data.utm_content ?? "",
  ];

  const endpoint = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(sheetName)}!A:A:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ values: [row] }),
  });

  if (!response.ok) return { ok: false, error: "Gagal menyimpan data ke spreadsheet." };
  return { ok: true };
}

async function readInput(request: Request): Promise<unknown> {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    return request.json();
  }

  const formData = await request.formData();
  return Object.fromEntries(formData.entries());
}

export async function POST(request: Request) {
  let input: unknown;

  try {
    input = await readInput(request);
  } catch {
    return Response.json({ ok: false, error: COMPLETE_MESSAGE }, { status: 400 });
  }

  const validated = validate(input);
  if (!validated.ok) {
    return Response.json({ ok: false, error: validated.error }, { status: 422 });
  }

  try {
    const result = await appendRow(validated.data);
    if (!result.ok) {
      return Response.json({ ok: false, error: result.error }, { status: 503 });
    }

    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: COMPLETE_MESSAGE }, { status: 500 });
  }
}
