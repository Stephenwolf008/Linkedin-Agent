const express = require("express");
const { z } = require("zod");
const { nanoid } = require("nanoid");
const { db } = require("./db");
const { generateDraft } = require("./generate");
const { LinkedInPublisher } = require("./linkedin");
const { config } = require("./config");

const router = express.Router();
const linkedInPublisher = new LinkedInPublisher();

const createDraftSchema = z.object({
  rawInput: z.string().min(1),
  options: z
    .object({
      tone: z.string().optional(),
      audience: z.string().optional(),
      length: z.string().optional(),
      hashtags: z.string().optional(),
    })
    .optional(),
});

function rowToDraft(row) {
  return {
    id: row.id,
    rawInput: row.raw_input,
    writerPrompt: row.writer_prompt,
    postText: row.post_text,
    images: JSON.parse(row.images_json),
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

router.post("/drafts", async (req, res) => {
  try {
    const parsed = createDraftSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: "Invalid payload", details: parsed.error.flatten() });
    }

    const { rawInput, options } = parsed.data;
    const { writerPrompt, postText, images } = await generateDraft(
      rawInput,
      options,
    );

    const id = nanoid();
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO drafts (id, raw_input, writer_prompt, post_text, images_json, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      id,
      rawInput,
      writerPrompt,
      postText,
      JSON.stringify(images),
      "draft",
      now,
      now,
    );

    const row = db.prepare("SELECT * FROM drafts WHERE id = ?").get(id);
    return res.json({ draft: rowToDraft(row) });
  } catch (err) {
    console.error("Generate draft error:", err);
    return res
      .status(500)
      .json({ error: err.message || "Failed to generate draft" });
  }
});

router.get("/drafts/:id", (req, res) => {
  const row = db
    .prepare("SELECT * FROM drafts WHERE id = ?")
    .get(req.params.id);
  if (!row) return res.status(404).json({ error: "Not found" });
  return res.json({ draft: rowToDraft(row) });
});

router.post("/drafts/:id/regenerate", async (req, res) => {
  try {
    const row = db
      .prepare("SELECT * FROM drafts WHERE id = ?")
      .get(req.params.id);
    if (!row) return res.status(404).json({ error: "Not found" });

    const rawInput = row.raw_input;
    const { writerPrompt, postText, images } = await generateDraft(
      rawInput,
      {},
    );
    const now = new Date().toISOString();

    db.prepare(
      `UPDATE drafts
       SET writer_prompt = ?, post_text = ?, images_json = ?, status = ?, updated_at = ?
       WHERE id = ?`,
    ).run(
      writerPrompt,
      postText,
      JSON.stringify(images),
      "draft",
      now,
      req.params.id,
    );

    const updated = db
      .prepare("SELECT * FROM drafts WHERE id = ?")
      .get(req.params.id);
    return res.json({ draft: rowToDraft(updated) });
  } catch (err) {
    console.error("Regenerate error:", err);
    return res
      .status(500)
      .json({ error: err.message || "Failed to regenerate" });
  }
});

router.post("/drafts/:id/publish", async (req, res) => {
  try {
    const row = db
      .prepare("SELECT * FROM drafts WHERE id = ?")
      .get(req.params.id);
    if (!row) return res.status(404).json({ error: "Not found" });

    const images = JSON.parse(row.images_json);
    const imagePaths = images.map((img) => img.localPath).filter(Boolean);

    // Publish to LinkedIn
    const result = await linkedInPublisher.post({
      text: row.post_text,
      imagePaths,
    });

    if (!result.success) {
      return res
        .status(500)
        .json({ error: result.error || "LinkedIn publish failed" });
    }

    const now = new Date().toISOString();
    db.prepare("UPDATE drafts SET status = ?, updated_at = ? WHERE id = ?").run(
      "published",
      now,
      req.params.id,
    );

    const updated = db
      .prepare("SELECT * FROM drafts WHERE id = ?")
      .get(req.params.id);
    return res.json({ draft: rowToDraft(updated), publishResult: result });
  } catch (err) {
    console.error("Publish error:", err);
    return res.status(500).json({ error: err.message || "Failed to publish" });
  }
});

// Health check
router.get("/health", (req, res) => res.json({ ok: true }));

// Config status (for UI to show what's configured)
router.get("/config-status", (req, res) => {
  res.json({
    llm: {
      provider: config.llm.useOllama ? "ollama" : "openai",
      configured: config.llm.useOllama ? true : !!config.llm.openaiKey,
    },
    image: {
      provider: config.image.useDalle ? "dalle" : "pollinations",
      configured: config.image.useDalle ? !!config.llm.openaiKey : true, // pollinations needs no key
    },
    linkedin: {
      configured: !!(config.linkedin.email && config.linkedin.password),
    },
  });
});

module.exports = { router };
