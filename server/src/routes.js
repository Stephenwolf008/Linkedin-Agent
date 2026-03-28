const express = require("express");
const { z } = require("zod");
const { nanoid } = require("nanoid");
const { db } = require("./db");
const { 
  generateSingleDraft, 
  generateSeriesPlan, 
  generateSeriesDraft,
  generateImagePrompt,
  getTrendingTopics 
} = require("./generate");
const { config } = require("./config");

const router = express.Router();

// Input Schemas
const singleDraftSchema = z.object({
  rawInput: z.string().optional(),
  options: z.object({
    tone: z.string().optional(),
    audience: z.string().optional(),
    length: z.string().optional(),
    provider: z.string().optional(),
  }).optional(),
});

const seriesPlanSchema = z.object({
  title: z.string().min(1),
  totalDays: z.number().min(2).max(100),
  options: z.object({ provider: z.string().optional() }).optional(),
});

const seriesDraftSchema = z.object({
  currentDay: z.number().min(1),
  options: z.object({
    tone: z.string().optional(),
    audience: z.string().optional(),
    length: z.string().optional(),
    provider: z.string().optional(),
  }).optional(),
});

// Single Draft Generation
router.post("/generate", async (req, res) => {
  try {
    const parsed = singleDraftSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid payload", details: parsed.error.flatten() });
    }

    const { rawInput, options } = parsed.data;
    const { postText } = await generateSingleDraft(rawInput, options);
    const imagePrompt = await generateImagePrompt(postText, options);

    const id = nanoid();
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO drafts (id, raw_input, post_text, image_prompt, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(id, rawInput || '', postText, imagePrompt, "draft", now, now);

    const row = db.prepare("SELECT * FROM drafts WHERE id = ?").get(id);
    return res.json({ draft: row });
  } catch (err) {
    console.error("Generate draft error:", err);
    return res.status(500).json({ error: err.message || "Failed to generate draft" });
  }
});

// Create Series Plan
router.post("/series", async (req, res) => {
  try {
    const parsed = seriesPlanSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid payload", details: parsed.error.flatten() });
    }

    const { title, totalDays, options } = parsed.data;
    const planJson = await generateSeriesPlan(title, totalDays, options);

    const id = nanoid();
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO series (id, title, total_days, current_day, plan_json, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(id, title, totalDays, 1, JSON.stringify(planJson), "active", now, now);

    const row = db.prepare("SELECT * FROM series WHERE id = ?").get(id);
    return res.json({ series: { ...row, plan_json: JSON.parse(row.plan_json) } });
  } catch (err) {
    console.error("Create series error:", err);
    return res.status(500).json({ error: err.message || "Failed to create series" });
  }
});

// Generate Series Post for a Day
router.post("/series/:id/generate", async (req, res) => {
  try {
    const parsed = seriesDraftSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid payload", details: parsed.error.flatten() });
    }

    const seriesId = req.params.id;
    const { currentDay, options } = parsed.data;

    const seriesRow = db.prepare("SELECT * FROM series WHERE id = ?").get(seriesId);
    if (!seriesRow) return res.status(404).json({ error: "Series not found" });

    const plan = JSON.parse(seriesRow.plan_json);
    const dayPlan = plan.find(p => p.day === currentDay);
    if (!dayPlan) return res.status(400).json({ error: "Day not found in series plan" });

    const { postText } = await generateSeriesDraft(
      seriesRow.title, 
      seriesRow.total_days, 
      currentDay, 
      dayPlan.topic, 
      dayPlan.description, 
      options?.tone, 
      options?.audience, 
      options?.length,
      options
    );
    
    const imagePrompt = await generateImagePrompt(postText, options);

    const draftId = nanoid();
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO drafts (id, raw_input, post_text, image_prompt, status, created_at, updated_at, series_id, series_day)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(draftId, dayPlan.topic, postText, imagePrompt, "draft", now, now, seriesId, currentDay);

    // Update series current_day
    db.prepare("UPDATE series SET current_day = ?, updated_at = ? WHERE id = ?").run(currentDay, now, seriesId);

    const draftRow = db.prepare("SELECT * FROM drafts WHERE id = ?").get(draftId);
    const updatedSeries = db.prepare("SELECT * FROM series WHERE id = ?").get(seriesId);

    return res.json({ 
      draft: draftRow, 
      series: { ...updatedSeries, plan_json: JSON.parse(updatedSeries.plan_json) } 
    });
  } catch (err) {
    console.error("Generate series draft error:", err);
    return res.status(500).json({ error: err.message || "Failed to generate series draft" });
  }
});

// Fetch all drafts
router.get("/drafts", (req, res) => {
  const rows = db.prepare("SELECT * FROM drafts ORDER BY datetime(created_at) DESC LIMIT 50").all();
  return res.json({ drafts: rows });
});

// Fetch all series
router.get("/series", (req, res) => {
  const rows = db.prepare("SELECT * FROM series ORDER BY datetime(created_at) DESC LIMIT 20").all();
  return res.json({ series: rows.map(r => ({ ...r, plan_json: JSON.parse(r.plan_json) })) });
});

// Fetch specific series
router.get("/series/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM series WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Not found" });
  return res.json({ series: { ...row, plan_json: JSON.parse(row.plan_json) } });
});

// AI Trends
router.get("/trends", async (req, res) => {
  try {
    const trends = await getTrendingTopics({ provider: req.query.provider });
    res.json({ trends });
  } catch(err) {
    res.status(500).json({ error: "Failed to fetch trends" });
  }
});

// Health check
router.get("/health", (req, res) => res.json({ ok: true }));

// Config status
router.get("/config-status", (req, res) => {
  res.json({
    llm: { provider: "gemini", configured: !!config.llm.geminiKey },
  });
});

module.exports = { router };
