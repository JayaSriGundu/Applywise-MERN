import { Router } from "express";
import Application from "../models/Application.js";

const router = Router();
const applicationFields = [
  "company",
  "role",
  "location",
  "jobUrl",
  "status",
  "dateApplied",
  "notes",
];

function applicationInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    const error = new Error("Request body must be a JSON object.");
    error.status = 400;
    throw error;
  }
  return Object.fromEntries(
    applicationFields
      .filter((field) => Object.hasOwn(body, field))
      .map((field) => [field, body[field]]),
  );
}

router.get("/", async (_request, response, next) => {
  try {
    const applications = await Application.find().sort({ dateApplied: -1, createdAt: -1 });
    response.json(applications);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (request, response, next) => {
  try {
    const application = await Application.create(applicationInput(request.body));
    response.status(201).json(application);
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (request, response, next) => {
  try {
    const application = await Application.findById(request.params.id);
    if (!application) {
      return response.status(404).json({ error: "Application not found." });
    }
    application.set(applicationInput(request.body));
    await application.save();
    response.json(application);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (request, response, next) => {
  try {
    const application = await Application.findByIdAndDelete(request.params.id);
    if (!application) {
      return response.status(404).json({ error: "Application not found." });
    }
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
