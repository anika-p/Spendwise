// api.test.js: exercises the real Express routes against a separate test database.
import request from "supertest";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { app } from "../server.js";
import User from "../models/User.js";

let testNumber = 0;
const testPassword = "TestPassword2026!";

async function createTestUser(label) {
  testNumber += 1;
  return User.create({
    name: `Test ${label}`,
    email: `test-${label}-${testNumber}@example.test`,
    passwordHash: await bcrypt.hash(testPassword, 4),
  });
}

function cookieFrom(response) {
  return response.headers["set-cookie"]?.[0]?.split(";")[0];
}

beforeAll(async () => {
  if (!process.env.MONGODB_URI?.endsWith("/spendwise_test")) {
    throw new Error("Tests must use the separate spendwise_test database");
  }
  await mongoose.connect(process.env.MONGODB_URI);
});

beforeEach(async () => {
  // Clear only test database collections, keeping indexes in place between cases.
  await Promise.all(Object.values(mongoose.connection.collections).map((collection) => collection.deleteMany({})));
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe("authentication", () => {
  test("registers, signs in, changes password, and revokes the old session", async () => {
    const registerResponse = await request(app).post("/api/auth/register").send({
      name: "Test Account",
      email: "register@example.test",
      password: testPassword,
    }).expect(201);
    const firstCookie = cookieFrom(registerResponse);
    expect(firstCookie).toBeTruthy();
    expect(registerResponse.body.user.passwordHash).toBeUndefined();

    const storedUser = await User.findOne({ email: "register@example.test" }).select("+passwordHash");
    expect(await bcrypt.compare(testPassword, storedUser.passwordHash)).toBe(true);
    await request(app).get("/api/auth/me").set("Cookie", firstCookie).expect(200);

    const changeResponse = await request(app).patch("/api/auth/change-password")
      .set("Cookie", firstCookie)
      .send({ currentPassword: testPassword, newPassword: "ChangedPassword2026!" })
      .expect(200);
    await request(app).get("/api/auth/me").set("Cookie", firstCookie).expect(401);

    await request(app).post("/api/auth/login")
      .send({ email: "register@example.test", password: testPassword }).expect(401);
    const loginResponse = await request(app).post("/api/auth/login")
      .send({ email: "register@example.test", password: "ChangedPassword2026!" }).expect(200);
    const currentCookie = cookieFrom(loginResponse);
    expect(currentCookie).toBeTruthy();

    await request(app).post("/api/auth/logout").set("Cookie", currentCookie).expect(200);
    await request(app).get("/api/auth/me").set("Cookie", currentCookie).expect(401);
    expect(changeResponse.body.user.email).toBe("register@example.test");
  });
});

describe("transaction CRUD and ownership", () => {
  test("protects CRUD so only the owner can read, change, or delete a record", async () => {
    const owner = await createTestUser("owner");
    const other = await createTestUser("other");
    await request(app).get("/api/transactions").expect(401);

    const ownerLogin = await request(app).post("/api/auth/login")
      .send({ email: owner.email, password: testPassword }).expect(200);
    const otherLogin = await request(app).post("/api/auth/login")
      .send({ email: other.email, password: testPassword }).expect(200);
    const ownerCookie = cookieFrom(ownerLogin);
    const otherCookie = cookieFrom(otherLogin);

    const created = await request(app).post("/api/transactions")
      .set("Cookie", ownerCookie)
      .send({ description: "Test groceries", amount: 425, type: "Expense", category: "Food", date: "2026-12-10" })
      .expect(201);
    const transactionId = created.body._id;

    const otherList = await request(app).get("/api/transactions").set("Cookie", otherCookie).expect(200);
    expect(otherList.body.pagination.total).toBe(0);
    await request(app).get(`/api/transactions/${transactionId}`).set("Cookie", otherCookie).expect(404);
    await request(app).put(`/api/transactions/${transactionId}`).set("Cookie", otherCookie)
      .send({ description: "Other user edit", amount: 425, type: "Expense", category: "Food", date: "2026-12-10" })
      .expect(404);
    await request(app).delete(`/api/transactions/${transactionId}`).set("Cookie", otherCookie).expect(404);

    const ownerList = await request(app).get("/api/transactions?page=1&limit=10")
      .set("Cookie", ownerCookie).expect(200);
    expect(ownerList.body.pagination.total).toBe(1);
    expect(ownerList.body.data[0].description).toBe("Test groceries");
    await request(app).get(`/api/transactions/${transactionId}`).set("Cookie", ownerCookie).expect(200);
    await request(app).put(`/api/transactions/${transactionId}`).set("Cookie", ownerCookie)
      .send({ description: "Updated groceries", amount: 450, type: "Expense", category: "Food", date: "2026-12-10" })
      .expect(200);
    await request(app).delete(`/api/transactions/${transactionId}`).set("Cookie", ownerCookie).expect(200);
    await request(app).get(`/api/transactions/${transactionId}`).set("Cookie", ownerCookie).expect(404);
  });

  test("validates pagination and returns a filtered CSV only for the signed-in user", async () => {
    const owner = await createTestUser("filters");
    const loginResponse = await request(app).post("/api/auth/login")
      .send({ email: owner.email, password: testPassword }).expect(200);
    const cookie = cookieFrom(loginResponse);
    for (const [description, amount] of [["Bus ticket", 80], ["Food market", 300]]) {
      await request(app).post("/api/transactions").set("Cookie", cookie).send({
        description, amount, type: "Expense", category: "Food", date: "2026-12-10",
      }).expect(201);
    }
    const page = await request(app).get("/api/transactions?page=1&limit=1&sortBy=amount&sortOrder=asc")
      .set("Cookie", cookie).expect(200);
    expect(page.body.data).toHaveLength(1);
    expect(page.body.pagination.total).toBe(2);
    expect(page.body.data[0].amount).toBe(80);

    const csv = await request(app).get("/api/transactions/export.csv?minAmount=100&maxAmount=500")
      .set("Cookie", cookie).expect(200);
    expect(csv.headers["content-type"]).toContain("text/csv");
    expect(csv.text).toContain("Food market");
    expect(csv.text).not.toContain("Bus ticket");
    await request(app).get("/api/transactions?minAmount=500&maxAmount=100")
      .set("Cookie", cookie).expect(400);
  });
});
