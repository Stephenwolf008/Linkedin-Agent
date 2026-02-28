const cron = require("node-cron");
const { config } = require("./config");
const { db } = require("./db");
const { generateDraft } = require("./generate");
const { LinkedInPublisher } = require("./linkedin");
const { nanoid } = require("nanoid");

class Scheduler {
  constructor() {
    this.task = null;
    this.publisher = new LinkedInPublisher();
  }

  start() {
    // Schedule: every day at the configured time
    const { hour, minute } = config.schedule;
    const cronExpression = `${minute} ${hour} * * *`;

    console.log(
      `[Scheduler] Starting daily schedule at ${hour}:${minute} ${config.schedule.timezone}`,
    );

    this.task = cron.schedule(
      cronExpression,
      () => {
        this.createDailyDraft();
      },
      {
        timezone: config.schedule.timezone,
      },
    );
  }

  stop() {
    if (this.task) {
      this.task.stop();
      this.task = null;
    }
  }

  async createDailyDraft() {
    console.log("[Scheduler] Creating daily draft...");

    try {
      // Check if we already have a draft for today
      const today = new Date().toISOString().split("T")[0];
      const existingDraft = db
        .prepare(
          `SELECT * FROM drafts WHERE DATE(created_at) = ? AND status = 'draft' LIMIT 1`,
        )
        .get(today);

      if (existingDraft) {
        console.log("[Scheduler] Draft already exists for today, skipping");
        return;
      }

      // Get topics from settings or use default rotation
      const topics = this.getTopicRotation();
      const topic = topics[Math.floor(Math.random() * topics.length)];

      // Generate the draft
      const { writerPrompt, postText, images } = await generateDraft(topic, {
        tone: "professional, thoughtful",
        audience: "LinkedIn professionals",
        length: "medium",
        hashtags: "#career #leadership #learning",
      });

      // Save to database
      const id = nanoid();
      const now = new Date().toISOString();

      db.prepare(
        `INSERT INTO drafts (id, raw_input, writer_prompt, post_text, images_json, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        id,
        topic,
        writerPrompt,
        postText,
        JSON.stringify(images),
        "draft",
        now,
        now,
      );

      console.log(`[Scheduler] Daily draft created: ${id}`);

      // TODO: Add notification system (email, webhook, etc.)
      // For now, the draft is ready for approval in the UI
    } catch (err) {
      console.error("[Scheduler] Failed to create daily draft:", err);
    }
  }

  getTopicRotation() {
    // Default topics for daily posts - can be customized via settings
    return [
      "Lessons learned from a recent project failure",
      "How I approach giving constructive feedback to teammates",
      "The importance of documentation in fast-moving teams",
      "Balancing technical debt with feature delivery",
      "What I wish I knew earlier in my career about communication",
      "How remote work has changed my approach to collaboration",
      'The value of saying "I don\'t know" and asking questions',
      "Mentorship: both giving and receiving",
      "My framework for prioritizing tasks when everything is urgent",
      "Building trust across different teams and departments",
      "How I stay current with technology trends without burnout",
      "The soft skills that made the biggest impact on my technical career",
    ];
  }

  // Manual trigger for testing
  async triggerNow() {
    return this.createDailyDraft();
  }

  getStatus() {
    return {
      running: !!this.task,
      nextRun: null,
      schedule: `${config.schedule.hour}:${config.schedule.minute}`,
      timezone: config.schedule.timezone,
    };
  }
}

module.exports = { Scheduler };
