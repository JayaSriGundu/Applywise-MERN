import assert from "node:assert/strict";
import test from "node:test";
import Application from "../src/models/Application.js";

test("application requires a company, job title, and application date", async () => {
  await assert.rejects(new Application({}).validate(), (error) => {
    assert.deepEqual(Object.keys(error.errors).sort(), ["company", "dateApplied", "role"]);
    return true;
  });
});

test("application rejects statuses outside the supported workflow", async () => {
  const application = new Application({
    company: "Northstar Labs",
    role: "Engineer",
    dateApplied: "2026-12-31",
    status: "In progress",
  });

  await assert.rejects(application.validate(), (error) => {
    assert.match(error.errors.status.message, /is not a valid enum value/);
    return true;
  });
});

test("application accepts a valid record and optional job listing URL", async () => {
  const application = new Application({
    company: "Northstar Labs",
    role: "Engineer",
    dateApplied: "2026-12-31",
    jobUrl: "https://example.com/jobs/123",
    status: "Applied",
  });

  await assert.doesNotReject(application.validate());
});

test("application rejects non-HTTP job listing URLs", async () => {
  const application = new Application({
    company: "Northstar Labs",
    role: "Engineer",
    dateApplied: "2026-12-31",
    jobUrl: "javascript:alert(1)",
  });

  await assert.rejects(application.validate(), (error) => {
    assert.match(error.errors.jobUrl.message, /HTTP or HTTPS/);
    return true;
  });
});

test("application rejects notes longer than 1000 characters", async () => {
  const application = new Application({
    company: "Northstar Labs",
    role: "Engineer",
    dateApplied: "2026-12-31",
    notes: "a".repeat(1001),
  });

  await assert.rejects(application.validate(), (error) => {
    assert.match(error.errors.notes.message, /1000/);
    return true;
  });
});
