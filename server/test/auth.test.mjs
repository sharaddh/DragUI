import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import session from "express-session";
import bcrypt from "bcryptjs";

Object.assign(process.env, {
  NODE_ENV: "production", JWT_SECRET: "test-only", ADMIN_SETUP_KEY: "setup-fixture",
  CLIENT_URL: "https://studio.example", RENDER_EXTERNAL_URL: "https://api.example",
  GOOGLE_CLIENT_ID: "test", GOOGLE_CLIENT_SECRET: "test", GOOGLE_CALLBACK_URL: "",
  GITHUB_CLIENT_ID: "test", GITHUB_CLIENT_SECRET: "test", GITHUB_CALLBACK_URL: "",
});
const { default: passport } = await import("../config/Passport.js");
const { default: auth } = await import("../routes/authRoutes.js");
const { default: admin } = await import("../routes/adminAuth.js");
const { default: Admin } = await import("../models/Admin.js");
const { default: User } = await import("../models/User.js");

const app = express();
app.use(express.json());
app.use(session({ secret: "test", resave: false, saveUninitialized: false }));
app.use(passport.initialize());
app.use("/api/auth", auth);
app.use("/api/admin-auth", admin);
let server, base;
test.before(async () => {
  server = app.listen(0, "127.0.0.1");
  await new Promise(resolve => server.once("listening", resolve));
  base = "http://127.0.0.1:" + server.address().port + "/api/";
});
test.after(() => server.close());

test("first admin requires a key, signs in and cannot repeat setup", async t => {
  let row;
  t.mock.method(Admin, "countDocuments", async () => Number(Boolean(row)));
  t.mock.method(Admin, "findOne", query => query.$or ? null : { select: () => row });
  t.mock.method(Admin, "create", async fields => {
    row = new Admin({ ...fields, password: await bcrypt.hash(fields.password, 4) });
    row.save = async () => row;
    return row;
  });
  const body = { adminId: "owner", password: "test-password", email: "owner@example.org", firstOnly: true };
  const post = (path, data) => fetch(base + "admin-auth/" + path, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
  });
  assert.equal((await post("register", body)).status, 403);
  const setup = { ...body, setupKey: process.env.ADMIN_SETUP_KEY };
  const created = await post("register", setup);
  assert.equal(created.status, 201);
  const result = await created.json();
  assert.equal(result.admin.role, "super_admin");
  assert.equal(result.admin.password, undefined);
  assert.ok(result.token);
  assert.equal((await post("register", setup)).status, 409);
  assert.equal((await post("login", body)).status, 200);
  row.isActive = false;
  assert.equal((await post("login", body)).status, 401);
});

for (const provider of ["google", "github"]) {
  test(provider + " redirects, checks state and completes sign-in", async t => {
    const url = base + "auth/" + provider;
    const start = await fetch(url, { redirect: "manual" });
    const target = new URL(start.headers.get("location"));
    assert.equal(target.searchParams.get("redirect_uri"), "https://api.example/api/auth/" + provider + "/callback");
    const state = target.searchParams.get("state");
    assert.ok(state);
    const cookie = start.headers.get("set-cookie").split(";")[0];
    const callback = (state, cookie) => fetch(url + "/callback?code=test&state=" + state, {
      redirect: "manual", headers: { cookie },
    });
    assert.equal((await callback("invalid", "")).headers.get("location"), "https://studio.example/login?error=oauth_failed");
    const strategy = passport._strategy(provider);
    t.mock.method(strategy._oauth2, "getOAuthAccessToken", (code, params, done) => done(null, "test", null, {}));
    t.mock.method(strategy, "userProfile", (_, done) => done(null, {
      id: "123", emails: [{ value: "user@example.org", verified: true }],
    }));
    const user = new User({ email: "user@example.org" });
    user.save = async () => user;
    t.mock.method(User, "findOne", async query => query.email === user.email ? user : null);
    const response = await callback(state, cookie);
    const destination = new URL(response.headers.get("location"));
    assert.equal(destination.origin + destination.pathname, "https://studio.example/auth-success");
    assert.ok(destination.searchParams.get("token"));
    assert.equal(user[provider + "Id"], "123");
  });
}
