(() => {
  const base = window.STORYTELLER_API_BASE || "/api";
  const timeoutMs = 90_000;

  async function request(path, options = {}) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), options.timeoutMs || timeoutMs);
    let response;

    try {
      response = await fetch(`${base}${path}`, {
        method: options.method || "GET",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          Accept: "application/json",
          ...(options.body === undefined ? {} : { "Content-Type": "application/json" }),
        },
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
        signal: controller.signal,
      });
    } catch (error) {
      if (error?.name === "AbortError") {
        throw new Error("The local Storyteller API timed out. Your turn is saved and can be retried.");
      }
      throw new Error("Could not reach the local Storyteller API. Check that the backend is running, then retry.");
    } finally {
      window.clearTimeout(timeout);
    }

    if (response.status === 404 || response.status === 405) {
      throw new Error("The local Storyteller API route is not available yet. Start the backend and retry.");
    }

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.toLowerCase().includes("application/json")) {
      throw new Error(`The local Storyteller API returned an unexpected response (HTTP ${response.status}).`);
    }

    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new Error("The local Storyteller API returned invalid JSON. Your turn is saved and can be retried.");
    }

    if (!response.ok) {
      throw new Error(typeof payload?.error === "string" ? payload.error : `The local Storyteller API returned HTTP ${response.status}.`);
    }
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      throw new Error("The local Storyteller API returned an invalid response object.");
    }
    return payload;
  }

  // Credentials and provider calls stay in the loopback backend, never in this client.
  window.storytellerClient = {
    endpoint: `${base}/turn`,
    sendTurn: (turn) => request("/turn", { method: "POST", body: turn }),
    generateClassicCampaign: (details) => request("/campaign/classic", { method: "POST", body: details }),
    generateOpenWorldCampaign: (details) => request("/campaign/open-world", { method: "POST", body: details }),
    getStatus: () => request("/status"),
    listModels: () => request("/models"),
    saveSettings: (settings) => request("/settings", { method: "POST", body: settings }),
  };
})();
