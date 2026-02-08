const app = require("../../server/app");
const supertest = require("supertest");

test("GET /ping", async () => {
  await supertest(app).get("/ping")
      .expect(200)
      .then((response) => {
        // Check data
        expect(response.body.result).toBe("pong");
      });
});


/* const request = require("supertest");
const express = require("express");
const db = require("../db/db");
const router = require("./index");

jest.mock("../db/db", () => ({ get: jest.fn() }));

describe("API router", () => {
    let app;
    beforeEach(() => {
        db.get.mockReset();
        app = express();
        app.use(express.json());
        app.use("/", router);
    });

    test("GET /ping returns pong", async () => {
        const res = await request(app).get("/ping");
        expect(res.status).toBe(200);
        expect(res.body).toEqual({ result: "pong" });
    });

    test("POST /presentations returns 400 when polls missing", async () => {
        const res = await request(app).post("/presentations").send({});
        expect(res.status).toBe(400);
        expect(res.body).toHaveProperty("error");
    });

    test("POST /presentations creates presentation (201) when valid", async () => {
        // INSERT presentations + INSERT poll -> at least two db.get calls; return empty results
        db.get.mockImplementation((q, p, cb) => cb(null, {}));
        const payload = { polls: [{ question: "Q1", options: ["a", "b"] }] };
        const res = await request(app).post("/presentations").send(payload);
        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty("presentation_id");
        expect(typeof res.body.presentation_id).toBe("string");
        expect(db.get).toHaveBeenCalled();
    });

    test("GET current poll returns 404 when presentation not found", async () => {
        db.get.mockImplementationOnce((q, p, cb) => cb(null, null));
        const res = await request(app).get("/presentations/some-id/polls/current");
        expect(res.status).toBe(404);
        expect(res.body).toHaveProperty("error");
    });

    test("GET current poll returns 409 when no active poll found", async () => {
        // first call returns presentation, second returns null for poll
        db.get
            .mockImplementationOnce((q, p, cb) => cb(null, { id: "pid", current_poll_index: 0 }))
            .mockImplementationOnce((q, p, cb) => cb(null, null));
        const res = await request(app).get("/presentations/pid/polls/current");
        expect(res.status).toBe(409);
        expect(res.body).toHaveProperty("error");
    });

    test("GET current poll returns poll data when present (200)", async () => {
        const pollObj = {
            id: "poll1",
            question: "Q?",
            options: JSON.stringify(["x", "y"]),
        };
        db.get
            .mockImplementationOnce((q, p, cb) => cb(null, { id: "pid", current_poll_index: 0 }))
            .mockImplementationOnce((q, p, cb) => cb(null, pollObj));
        const res = await request(app).get("/presentations/pid/polls/current");
        expect(res.status).toBe(200);
        expect(res.body).toEqual({
            poll_id: "poll1",
            question: "Q?",
            options: ["x", "y"],
        });
    });

    test("PUT update current returns 404 when presentation not found", async () => {
        db.get.mockImplementationOnce((q, p, cb) => cb(null, null));
        const res = await request(app).put("/presentations/nope/polls/current");
        expect(res.status).toBe(404);
        expect(res.body).toHaveProperty("error");
    });

    test("PUT update current returns 409 when no more polls available", async () => {
        // presentation with current_poll_index = 1 -> newIndex = 2
        db.get
            .mockImplementationOnce((q, p, cb) => cb(null, { id: "pid", current_poll_index: 1 }))
            .mockImplementationOnce((q, p, cb) => cb(null, { totalPolls: 2 }));
        const res = await request(app).put("/presentations/pid/polls/current");
        expect(res.status).toBe(409);
        expect(res.body).toHaveProperty("error");
    });

    test("PUT update current advances and returns next poll (200)", async () => {
        const nextPoll = { id: "p2", question: "Next?", options: JSON.stringify(["1", "2"]) };
        // sequence: select presentation, count total polls, update presentations, select poll
        db.get
            .mockImplementationOnce((q, p, cb) => cb(null, { id: "pid", current_poll_index: 0 }))
            .mockImplementationOnce((q, p, cb) => cb(null, { totalPolls: 2 }))
            .mockImplementationOnce((q, p, cb) => cb(null, {})) // update result
            .mockImplementationOnce((q, p, cb) => cb(null, nextPoll));
        const res = await request(app).put("/presentations/pid/polls/current");
        expect(res.status).toBe(200);
        expect(res.body).toEqual({
            poll_id: "p2",
            question: "Next?",
            options: ["1", "2"],
        });
    });

    test("GET current returns 500 on db error", async () => {
        db.get.mockImplementationOnce((q, p, cb) => cb(new Error("db fail")));
        const res = await request(app).get("/presentations/err/polls/current");
        expect(res.status).toBe(500);
        expect(res.body).toHaveProperty("error");
    });
}); */