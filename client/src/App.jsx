import "./App.css";
import { useEffect, useMemo, useState } from "react";

async function apiJson(path, options) {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message = data?.error || `Request failed: ${res.status}`;
    throw new Error(message);
  }
  return data;
}

function StatusPill({ label, ok, detail }) {
  return (
    <span className={`pill ${ok ? "pillGreen" : "pillRed"}`} title={detail}>
      {label}: {ok ? "✓" : "✗"}
    </span>
  );
}

function App() {
  const [rawInput, setRawInput] = useState("");
  const [tone, setTone] = useState("professional, authentic");
  const [audience, setAudience] = useState("general LinkedIn audience");
  const [hashtags, setHashtags] = useState("#learning #career");
  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Config status
  const [configStatus, setConfigStatus] = useState(null);

  const canGenerate = useMemo(
    () => rawInput.trim().length > 0 && !loading,
    [rawInput, loading],
  );

  async function onGenerate() {
    setError("");
    setLoading(true);
    try {
      const data = await apiJson("/api/drafts", {
        method: "POST",
        body: JSON.stringify({
          rawInput,
          options: { tone, audience, hashtags, length: "medium" },
        }),
      });
      setDraft(data.draft);
    } catch (e) {
      setError(e?.message || "Failed to generate");
    } finally {
      setLoading(false);
    }
  }

  async function onRegenerate() {
    if (!draft) return;
    setError("");
    setLoading(true);
    try {
      const data = await apiJson(`/api/drafts/${draft.id}/regenerate`, {
        method: "POST",
      });
      setDraft(data.draft);
    } catch (e) {
      setError(e?.message || "Failed to regenerate");
    } finally {
      setLoading(false);
    }
  }

  async function onPublish() {
    if (!draft) return;
    setError("");
    setLoading(true);
    try {
      const data = await apiJson(`/api/drafts/${draft.id}/publish`, {
        method: "POST",
      });
      setDraft(data.draft);
    } catch (e) {
      setError(e?.message || "Failed to publish");
    } finally {
      setLoading(false);
    }
  }

  // Load config status on mount
  useEffect(() => {
    loadStatus();
    const interval = setInterval(loadStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  async function loadStatus() {
    try {
      const [configRes] = await Promise.all([apiJson("/api/config-status")]);
      setConfigStatus(configRes);
    } catch (e) {
      console.error("Failed to load status:", e);
    }
  }

  const allConfigured =
    configStatus &&
    configStatus.llm.configured &&
    configStatus.image.configured &&
    configStatus.linkedin.configured;

  async function onCopy() {
    if (!draft?.postText) return;
    await navigator.clipboard.writeText(draft.postText);
  }

  return (
    <div className="page">
      <header className="header">
        <div className="brand">
          <div className="brandTitle">LinkedIn Automatic Posting Agent</div>
          <div className="brandSub">
            Generate, preview, regenerate, then publish
          </div>
        </div>
        <div className="statusRow">
          {configStatus && (
            <>
              <StatusPill
                label="LLM"
                ok={configStatus.llm.configured}
                detail={configStatus.llm.provider}
              />
              <StatusPill
                label="Image"
                ok={configStatus.image.configured}
                detail={configStatus.image.provider}
              />
              <StatusPill
                label="LinkedIn"
                ok={configStatus.linkedin.configured}
              />
            </>
          )}
          <span
            className={`pill ${draft?.status === "published" ? "pillGreen" : "pillGray"}`}
          >
            {draft ? `Status: ${draft.status}` : "No draft"}
          </span>
        </div>
      </header>

      {!allConfigured && (
        <div className="warningBanner">
          <strong>Setup required:</strong> Configure your API keys in the
          server/.env file. See server/.env.example for details.
        </div>
      )}

      <main className="grid">
        <section className="panel">
          <h2 className="panelTitle">1) Your raw idea</h2>
          <label className="label">
            Topic / incident
            <textarea
              className="textarea"
              rows={7}
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              placeholder="e.g., Our production outage taught me a lot about incident communication..."
            />
          </label>

          <div className="row2">
            <label className="label">
              Tone
              <input
                className="input"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
              />
            </label>
            <label className="label">
              Audience
              <input
                className="input"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
              />
            </label>
          </div>

          <label className="label">
            Hashtags (optional)
            <input
              className="input"
              value={hashtags}
              onChange={(e) => setHashtags(e.target.value)}
            />
          </label>

          {error ? <div className="error">{error}</div> : null}

          <div className="actions">
            <button
              className="btnPrimary"
              disabled={!canGenerate}
              onClick={onGenerate}
            >
              {loading ? "Working…" : "Generate draft"}
            </button>
            <button
              className="btn"
              disabled={!draft || loading}
              onClick={onRegenerate}
            >
              Regenerate
            </button>
            <button
              className="btn"
              disabled={!draft || loading}
              onClick={onPublish}
            >
              Approve & Publish
            </button>
          </div>

          <div className="hint">
            Publishing posts directly to LinkedIn via Playwright automation.
            Make sure your LinkedIn credentials are configured in .env
          </div>
        </section>

        <section className="panel">
          <h2 className="panelTitle">3) Configuration</h2>

          {configStatus ? (
            <div className="configList">
              <div className="configItem">
                <span className="configLabel">LLM Provider:</span>
                <span className="configValue">
                  {configStatus.llm.provider}
                  {configStatus.llm.configured ? " ✓" : " ✗ (needs API key)"}
                </span>
              </div>
              <div className="configItem">
                <span className="configLabel">Image Provider:</span>
                <span className="configValue">
                  {configStatus.image.provider}
                  {configStatus.image.configured ? " ✓" : " ✗ (needs API key)"}
                </span>
              </div>
              <div className="configItem">
                <span className="configLabel">LinkedIn:</span>
                <span className="configValue">
                  {configStatus.linkedin.configured
                    ? "Configured ✓"
                    : "Not configured ✗"}
                </span>
              </div>
            </div>
          ) : (
            <div className="empty">Loading configuration...</div>
          )}

          <div className="hint">
            Edit <code>server/.env</code> to configure API keys and credentials.
            Restart the server after making changes.
          </div>
        </section>

        <section className="panel">
          <div className="panelHeader">
            <h2 className="panelTitle">2) Preview</h2>
            <div className="panelHeaderActions">
              <button
                className="btnSmall"
                disabled={!draft?.postText}
                onClick={onCopy}
              >
                Copy text
              </button>
            </div>
          </div>

          {!draft ? (
            <div className="empty">
              Generate a draft to see the preview here.
            </div>
          ) : (
            <div className="preview">
              <div className="previewCard">
                <div className="previewMeta">
                  <div className="avatar" />
                  <div>
                    <div className="name">You</div>
                    <div className="meta">Draft preview</div>
                  </div>
                </div>

                <div className="postText">
                  {draft.postText.split("\n").map((line, idx) => (
                    <div key={idx}>
                      {line || <span className="lineBreak">&nbsp;</span>}
                    </div>
                  ))}
                </div>

                <div className="images">
                  {draft.images?.map((img) => (
                    <img
                      key={img.id}
                      className="img"
                      src={img.url}
                      alt={img.alt}
                    />
                  ))}
                </div>
              </div>

              <details className="details">
                <summary>Show internal writer prompt (debug)</summary>
                <pre className="prompt">{draft.writerPrompt}</pre>
              </details>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
