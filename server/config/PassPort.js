import { createPublicKey } from "node:crypto";
import jwt from "jsonwebtoken";

export async function verifyGoogleCredential(credential) {
    const audience = process.env.GOOGLE_CLIENT_ID;
    if (!audience) throw Object.assign(new Error("Google login is disabled"), { status: 503 });
    const header = typeof credential === "string" ? jwt.decode(credential, { complete: true })?.header : null;
    if (header?.alg !== "RS256" || !header.kid) return null;

    const response = await fetch("https://www.googleapis.com/oauth2/v3/certs", {
        signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw Object.assign(new Error("Google sign-in is unavailable"), { status: 502 });
    const { keys } = await response.json();
    const key = keys.find(({ kid }) => kid === header.kid);
    if (!key) return null;

    try {
        const claims = jwt.verify(credential, createPublicKey({ key, format: "jwk" }), {
            algorithms: ["RS256"],
            audience,
            issuer: ["https://accounts.google.com", "accounts.google.com"],
        });
        if (claims.exp && claims.sub && claims.email_verified === true && typeof claims.email === "string") {
            return claims;
        }
    } catch {
        return null;
    }
    return null;
}
