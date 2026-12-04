import assert from "node:assert/strict";

const customer = "http://127.0.0.1:3000";
const admin = "http://127.0.0.1:4000";
const backend = "http://127.0.0.1:5000";

async function get(origin, path, expectedType) {
    const response = await fetch(new URL(path, origin), {
        redirect: "error",
        signal: AbortSignal.timeout(5000),
    }).catch((error) => {
        throw new Error(`GET ${origin}${path}: ${error.cause?.code || error.name}`);
    });
    assert.ok(response.ok, `GET ${origin}${path} returned HTTP ${response.status}`);
    assert.match(response.headers.get("content-type") || "", expectedType,
        `GET ${origin}${path} returned an unexpected content type`);
    return response;
}

async function checkList(origin, path) {
    const data = await getJson(origin, path);
    assert.ok(Array.isArray(data), `GET ${origin}${path} should return a JSON array`);
}

async function getJson(origin, path) {
    const response = await get(origin, path, /application\/json/i);
    return response.json().catch(() => {
        throw new Error(`GET ${origin}${path} did not contain valid JSON`);
    });
}

async function checkFrontend(origin) {
    const html = await (await get(origin, "/", /text\/html/i)).text();
    const bundle = html.match(/\bsrc=["']?(\/static\/js\/[\w.-]+\.js)(?=["'\s>])/i)?.[1];
    assert.ok(bundle, `Expected a CRA JavaScript bundle for ${origin}`);
    const asset = await get(origin, bundle, /javascript/i);
    await asset.body?.cancel();
    await checkList(origin, "/api/products");
}

const checks = [
    ["Backend demo and catalog", async () => {
        const settings = await getJson(backend, "/api/config/paypal");
        assert.equal(settings?.demoMode, true, "Expected the local backend to be in demo mode");
        await checkList(backend, "/api/products");
        await checkList(backend, "/api/categories");
    }],
    ["Customer page, bundle and API proxy", () => checkFrontend(customer)],
    ["Admin page, bundle and API proxy", () => checkFrontend(admin)],
];

const results = await Promise.allSettled(checks.map(([, check]) => check()));
for (const [index, result] of results.entries()) {
    const [label] = checks[index];
    if (result.status === "fulfilled") {
        console.log(`PASS ${label}`);
    } else {
        console.error(`FAIL ${label}: ${result.reason.message}`);
        process.exitCode = 1;
    }
}
