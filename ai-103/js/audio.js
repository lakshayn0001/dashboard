// Per-module spoken audio summaries using the browser Web Speech API, with a synchronized
// read-along fallback when speech synthesis is unavailable.
window.AI103_AUDIO = (() => {
  const SCRIPTS = {
    1: {
      title: "Architecture, Identity and Private Networking",
      chapters: [
        {
          label: "Core Idea",
          text: "Module 1 establishes the zero-trust foundation for Microsoft Foundry. Standard Foundry resources host models and agents under one Azure Cognitive Services namespace with clean project sub-scopes. On exam scenarios requiring strict compliance, eliminate stored API keys completely by disabling local authentication and enforcing Microsoft Entra ID."
        },
        {
          label: "Azure Stack & SDKs",
          text: "Always authenticate runtime Python apps with DefaultAzureCredential and Managed Identity. Assign least-privilege roles at the smallest scope: Azure AI User or Foundry Agent Consumer for runtime callers, while platform engineers hold Foundry Project Manager separately. Link Private Endpoints with Private DNS zones so traffic resolves to internal virtual network addresses rather than public IPs."
        },
        {
          label: "Exam Traps",
          text: "Watch out for three classic traps. First, storing an API key in Key Vault when Managed Identity is supported fails keyless audits. Second, creating a Private Endpoint without linking its Private DNS zone leaves containers calling a blocked public IP with 403 errors. Third, Foundry or Search indexers still need explicit Shared Private Link approval plus Storage Blob Data Reader rights."
        },
        {
          label: "Quick Check",
          text: "Before moving on, verify four checks from memory: local auth disabled, separate admin and runtime RBAC scopes, Private DNS linked to the caller's VNet, and every outbound Shared Private Link manually approved."
        }
      ]
    },
    2: {
      title: "Model Selection, Tiers, Quota and Router",
      chapters: [
        {
          label: "Core Idea",
          text: "Module 2 covers picking the right model deployment tier without breaching data residency or blowing your token budget. Compare Global Standard, Data Zone Standard, and Provisioned Throughput Units. Whenever compliance restricts processing geography, pick Data Zone tiers within the EU or US boundary rather than Global deployments."
        },
        {
          label: "Azure Stack & SDKs",
          text: "Use Microsoft Foundry Model Router in Balanced, Cost, or Quality modes to send simple classification prompts to compact fast models while reserving reasoning models for complex synthesis. Pair baseline Data Zone Provisioned capacity with API Management GenAI Gateway spillover to Data Zone Standard pay-as-you-go during morning bursts."
        },
        {
          label: "Exam Traps",
          text: "Expect rate-limit arithmetic questions. Standard quota counts both requests per minute and tokens per minute: multiply tickets per minute by calls per ticket and average tokens plus twenty-five percent headroom. Never leave max_output_tokens unnecessarily high when concurrency matters, and handle HTTP 429 strictly by honoring Retry-After headers with exponential jitter backoff."
        },
        {
          label: "Quick Check",
          text: "Ask three exam questions on every sizing scenario: Where can failover execute geographically? Does a burst exhaust TPM before RPM? And how are retry attempts capped?"
        }
      ]
    },
    3: {
      title: "Observability, Evaluations and Continuous Red Teaming",
      chapters: [
        {
          label: "Core Idea",
          text: "Module 3 turns prototype prompts into observable, release-gated production workloads. Trace every model call, tool invocation, and retrieval step end-to-end with OpenTelemetry into Azure Monitor Application Insights. Separate evaluation of retrieval quality from generation accuracy so you isolate the exact failing layer quickly."
        },
        {
          label: "Azure Stack & SDKs",
          text: "Configure azure-monitor-opentelemetry alongside the azure-ai-evaluation SDK in CI pipelines. Run evaluators like ToolCallAccuracyEvaluator and GroundednessEvaluator against stratified test datasets, and automate adversarial probing using Azure RedTeam integrated with PyRIT before promoting new model or prompt releases."
        },
        {
          label: "Exam Traps",
          text: "Two critical exam traps appear often. First, leaving GenAI content recording enabled in production telemetry dumps user prompts, PII, and secret tool arguments directly into Application Insights logs—set content recording to false in prod. Second, running red teaming only once at initial launch goes stale after every prompt or model update."
        },
        {
          label: "Quick Check",
          text: "Confirm that sensitive payload capture is disabled in production spans, baseline thresholds gate pull requests in CI/CD, and failures become permanent regression test cases."
        }
      ]
    },
    4: {
      title: "Responsible AI and Content Safety Guardrails",
      chapters: [
        {
          label: "Core Idea",
          text: "Module 4 protects users and applications from harmful media, jailbreaks, and fabricated outputs. Screen inputs before generation and verify outputs before display. Treat every retrieved document, web result, and OCR snippet as untrusted user-level data rather than system instructions."
        },
        {
          label: "Azure Stack & SDKs",
          text: "Use Azure AI Content Safety with ContentSafetyClient. Call analyze_text for severity scoring from zero to six, shield_prompt to catch direct and indirect prompt injections across both userPrompt and retrieved documents arrays, and detect_groundedness to verify generated claims against source passages."
        },
        {
          label: "Exam Traps",
          text: "Never assume violence or hate severity filters alone can stop an indirect prompt injection hidden inside a PDF—only Prompt Shields screens documents[] for embedded instructions. Also remember that Microsoft Spotlighting tags reduce instruction confusion, yet only deterministic application logic and human review should gate sensitive write actions."
        },
        {
          label: "Quick Check",
          text: "Remember the invariant: human approvals must bind to an exact draft digest, recipient, case scope, and expiry time. If a draft changes, the prior approval becomes void."
        }
      ]
    },
    5: {
      title: "Responses API, Structured Outputs and Optimization",
      chapters: [
        {
          label: "Core Idea",
          text: "Module 5 builds reliable generative backends with Microsoft Foundry's Responses API. Climb the optimization ladder in strict order: prompt engineering and prompt caching first, RAG for changing knowledge, Structured Outputs for deterministic schema formatting, and Fine-Tuning only after prompt tuning hits a ceiling."
        },
        {
          label: "Azure Stack & SDKs",
          text: "Acquire an OpenAI client through AIProjectClient.get_openai_client and pass Pydantic schemas via Structured Outputs to enforce grammar-constrained JSON. Choose Supervised Fine-Tuning for consistent format or domain conventions, Direct Preference Optimization for style and refusal tone, and Reinforcement Fine-Tuning with programmatic graders for verifiable multi-step reasoning."
        },
        {
          label: "Exam Traps",
          text: "Do not fine-tune a model with SFT to memorize weekly policy updates—use RAG instead. Never assume Structured Outputs cannot fail: if max_output_tokens cuts off generation mid-object or the model triggers a safety refusal, JSON remains invalid unless your code checks status completed and non-refusal fields. Bound self-critique loops to control latency and hidden reasoning bills."
        },
        {
          label: "Quick Check",
          text: "Distinguish optimization tools clearly: SFT teaches structure, DPO aligns preference pairs, RFT optimizes against automated graders, and RAG supplies live changing facts."
        }
      ]
    },
    6: {
      title: "RAG, Hybrid Search and Foundry IQ",
      chapters: [
        {
          label: "Core Idea",
          text: "Module 6 grounds generative answers in current, security-trimmed enterprise knowledge. Grounding separates retrieval quality from synthesis quality. If the caller lacks permission to read a passage, that passage must never enter candidate scoring or model context."
        },
        {
          label: "Azure Stack & SDKs",
          text: "Combine lexical BM25 keyword matching for exact part codes with VectorizableTextQuery semantic search inside Azure AI Search. Let Reciprocal Rank Fusion merge both lists, then apply Semantic Ranker to reorder the top fifty candidates, or adopt Foundry IQ Knowledge Bases for multi-query agentic decomposition. Always enforce Entra group filters via OData search.in."
        },
        {
          label: "Exam Traps",
          text: "Avoid four costly exam mistakes. First, filtering secret documents in system prompts after retrieval leaks data reliably. Second, pure vector search frequently misses exact invoice numbers or SKU identifiers unless paired with BM25 and filterable keyword fields. Third, Semantic Ranker cannot rescue a document excluded before ranking. Fourth, changing embedding models requires rebuilding the vector space cleanly."
        },
        {
          label: "Quick Check",
          text: "When retrieval returns zero authorized passages, instruct your application to abstain cleanly and emit a missing-evidence trace rather than guessing from pretraining memory."
        }
      ]
    },
    7: {
      title: "Foundry Agent Service, Tools and Bounded MCP Approvals",
      chapters: [
        {
          label: "Core Idea",
          text: "Module 7 builds single agents with strict authority, bounded execution budgets, and safe real-world actions. Keep conversation state, user preferences, corporate indexes, and live account balances strictly separate. Remembered preferences must never authorize financial or administrative permissions."
        },
        {
          label: "Azure Stack & SDKs",
          text: "Choose PromptAgentDefinition when Foundry manages tool loops and conversation state cleanly, or Hosted Agents when custom Python frameworks run in a managed container. Attach external tools via MCPTool. Keep read-only lookups on require_approval never within bounded step counts, while locking money transfers, refunds, and emails under require_approval always."
        },
        {
          label: "Exam Traps",
          text: "Two high-frequency traps appear on agent questions. First, without explicit max-step or retry ceilings, recursive tool loops burn token budgets indefinitely. Second, network replays or worker retries can execute an approved write twice unless the server tracks an immutable action digest alongside atomic outbox deduplication."
        },
        {
          label: "Quick Check",
          text: "At execution time, re-verify four invariants: caller entitlement still holds, approval has not expired, target recipient and payload bytes still match v4, and operation receipt ID is idempotent."
        }
      ]
    },
    8: {
      title: "Multi-Agent Orchestration and A2A Protocol",
      chapters: [
        {
          label: "Core Idea",
          text: "Module 8 scales beyond one mega-prompt into specialized agent teams. Split responsibilities when a single prompt accumulates conflicting tool contracts. Choose between internal parallel DAG execution and cross-organization agent delegation depending on ownership boundaries."
        },
        {
          label: "Azure Stack & SDKs",
          text: "Adopt Microsoft Agent Framework—the unified evolution replacing both Semantic Kernel and AutoGen—using ChatAgent, FoundryChatClient, and WorkflowBuilder. Wire independent specialists with Fan-Out and Fan-In edges so slowest-branch latency governs runtime rather than adding every branch serially. For external organization agents, use the Agent-to-Agent protocol discovering Agent Cards at well-known endpoints."
        },
        {
          label: "Exam Traps",
          text: "Do not confuse MCP with A2A: MCP connects an agent to tools and structured data sources, whereas A2A delegates sub-goals between opaque external agents across trust boundaries. Also prevent infinite handoff loops with strict hop limits, preserve distributed trace IDs across Fan-In aggregators, and avoid picking legacy AutoGen in greenfield architectures."
        },
        {
          label: "Quick Check",
          text: "Internal specialists share tools and checkpointed workflow state in Agent Framework; external partner agents collaborate over authenticated A2A HTTPS endpoints."
        }
      ]
    },
    9: {
      title: "Visual Analysis, Video Evidence and Visual Safety",
      chapters: [
        {
          label: "Core Idea",
          text: "Module 9 teaches visual inspection, verifiable media provenance, and multi-gate publication controls. Whether checking parcel damage across photos and video clips or moderating seller uploads, a visual score alone never proves business facts or release safety."
        },
        {
          label: "Azure Stack & SDKs",
          text: "Compare Azure AI Vision Image Analysis primitives—noting retirement and migration guidance toward Azure Content Understanding—for structured visual extraction and OCR, alongside multimodal GPT or Phi Vision models for reasoning. Always front visual publishing pipelines with Azure AI Content Safety image classification."
        },
        {
          label: "Exam Traps",
          text: "Watch these three visual traps. First, embedded text inside an uploaded photograph can execute indirect prompt injection unless screened separately with OCR plus Prompt Shields. Second, cropping an approved image changes its bytes and can slice off mandatory watermarks, invalidating the prior approval. Third, photos do not prove timestamps without a trusted system event."
        },
        {
          label: "Quick Check",
          text: "Four independent visual release gates must pass on the exact final asset revision: harm scan, text-injection screen, commercial usage license, and preserved visible watermark."
        }
      ]
    },
    10: {
      title: "Multimodal Vision Cost, Mask Editing and Async Video",
      chapters: [
        {
          label: "Core Idea",
          text: "Module 10 covers multimodal token economics, surgical image editing with masks, and asynchronous video rendering pipelines. Preserve protected regions accurately while managing long-running media operations safely under worker timeouts."
        },
        {
          label: "Azure Stack & SDKs",
          text: "Inside Foundry Responses Vision calls, pass detail low for low-cost coarse screening and switch to detail high or targeted crops when reading small serial plates. For image edits with gpt-image-1, supply a matching alpha mask where transparent pixels mark the editable zone, then composite protected product pixels back and verify exact byte integrity. Persist job IDs across async video status polling—noting Sora 2 retirement."
        },
        {
          label: "Exam Traps",
          text: "Two frequent exam mistakes happen here. First, never expect an image-editing prompt alone without a verified pixel composite to keep protected logo or switch regions byte-exact. Second, when an async video status request times out, look up and reconcile the saved request ID before ever submitting a duplicate expensive render."
        },
        {
          label: "Quick Check",
          text: "For 24-fps partial video retakes, validate that inserted slice length matches the replaced window exactly so total clip frame duration stays locked."
        }
      ]
    },
    11: {
      title: "Natural Language Processing, PII and Safe Translation",
      chapters: [
        {
          label: "Core Idea",
          text: "Module 11 builds privacy-preserving multilingual complaint and document triage. Before translating or drafting customer summaries, scrub personally identifiable data deterministically and keep conversational sentiment strictly separated from financial approval rules."
        },
        {
          label: "Azure Stack & SDKs",
          text: "Call TextAnalyticsClient.recognize_pii_entities before passing text into generative models or logs, and evaluate recall per language. Use Conversational Language Understanding for bounded intent and slot routing, TextTranslationClient with custom dynamic glossaries or no-translate tags to protect contract and meter IDs, and Azure Language MCP when agents invoke language tools."
        },
        {
          label: "Exam Traps",
          text: "Avoid three exam traps. First, using sentiment scores to approve refunds instead of isolating sentiment for queue priority. Second, translating domain identifiers like Meter M-1024 across languages. Third, letting an LLM draft an ungrounded claim like refund approved when the redacted transcript contains no evidence supporting it."
        },
        {
          label: "Quick Check",
          text: "Every compliance draft must preserve unique redacted identifiers and pass verbatim quote verification against the sanitized source complaint."
        }
      ]
    },
    12: {
      title: "Speech Recognition and Interruptible Voice Live Agents",
      chapters: [
        {
          label: "Core Idea",
          text: "Module 12 delivers sub-500-millisecond conversational voice assistants that handle natural interruptions safely. Unlike slow sequential REST pipelines, bidirectional WebSocket streaming listens continuously and stops assistant audio immediately when a caller speaks up."
        },
        {
          label: "Azure Stack & SDKs",
          text: "Build interactive voice loops on the Voice Live API using azure-ai-voicelive paired with Semantic VAD to distinguish real barge-in interruptions from brief background fillers. When standard SpeechRecognizer needs domain accuracy on confusing numbers like quince versus cincuenta or rare station names, start with lightweight Phrase Lists and custom subdomain Entra endpoints."
        },
        {
          label: "Exam Traps",
          text: "Watch four critical Speech pitfalls. First, Microsoft Entra authentication with Speech or Voice Live WebSockets fails with 401 unless you configure a resource-specific custom subdomain endpoint. Second, never execute API writes from interim partial utterances. Third, flush local audio buffers immediately upon barge-in and synchronize turn history. Fourth, read back revised slot values."
        },
        {
          label: "Quick Check",
          text: "Commit an action only when all three hold: speech turn is final, translated numbers match the source evidence, and confirmation covers the latest revised station."
        }
      ]
    },
    13: {
      title: "Document Intelligence, Content Understanding and Math Audits",
      chapters: [
        {
          label: "Core Idea",
          text: "Module 13 selects the right extraction engine and stops over-trusting high AI confidence numbers. Choose specialized extractors that retain spatial page coordinates and timestamps so reviewers can trace every extracted figure straight back to its source."
        },
        {
          label: "Azure Stack & SDKs",
          text: "Pick Azure AI Document Intelligence prebuilt-invoice for standardized invoices requiring line-item tables, confidence scores, and bounding polygons. Pick Azure Content Understanding for unified multimodal schemas across audio, video, and complex multi-document packs—noting retirement of historical pro mode in favor of current agentic contracts."
        },
        {
          label: "Exam Traps",
          text: "This domain's biggest exam trap is the confident discrepancy: Document Intelligence can return 0.99 confidence on a clearly printed total of 540 dollars when line items add up to 450 dollars. Confidence measures OCR legibility, never accounting validity. Always reconcile totals arithmetically, check currency, and require non-null page references."
        },
        {
          label: "Quick Check",
          text: "Route invoices cleanly using three rules: missing page reference triggers locate source, confidence below threshold triggers manual review, and line-sum mismatch triggers reconcile discrepancy."
        }
      ]
    },
    14: {
      title: "Search Enrichment Skillsets and Index Projections",
      chapters: [
        {
          label: "Core Idea",
          text: "Module 14 automates multi-stage document cracking, redaction, chunking, and vector indexing inside Azure AI Search. Configure deletion tracking before initial ingestion so withdrawn policies never survive as orphaned search chunks in customer answers."
        },
        {
          label: "Azure Stack & SDKs",
          text: "Assemble SearchIndexerSkillset pipelines chaining PiiDetectionSkill, TextSplitSkill, Custom WebApiSkill, and AzureOpenAIEmbeddingSkill using Managed Identity. Map one parent PDF cleanly into searchable child chunks through IndexProjections linked by parent IDs, and enforce source site ACL fields per chunk."
        },
        {
          label: "Exam Traps",
          text: "Notice three classic Search pipeline traps. First, enabling Index Projections without configuring a blob deletion policy before ingestion leaves ghost chunks permanently searchable after source files are deleted. Second, storage soft-delete retention must exceed the indexer polling interval. Third, large PDFs hit truncation unless skill batching and indexer character limits match your SKU."
        },
        {
          label: "Quick Check",
          text: "Confirm that index projections cascade deletes from parent to child, PII redaction runs prior to chunk embedding, and storage retention outlasts indexer cadence."
        }
      ]
    },
    15: {
      title: "Cross-Domain Capstone and Final Exam Invariants",
      chapters: [
        {
          label: "Core Idea",
          text: "Module 15 pulls all five AI-103 domains into one cohesive production architecture. Across every multi-step enterprise case—whether banking compliance or disputed freight claims—security boundaries, provenance links, and human accountability remain in application code, never inside generated model text."
        },
        {
          label: "Azure Stack & SDKs",
          text: "Enforce keyless Managed Identity and Private DNS end to end; pass Data Zone requests through APIM spillover; run Prompt Shields on documents before Foundry Responses or Agent Framework DAGs; filter AI Search via Entra ACLs; require immutable MCP approvals with idempotent receipts; and validate extraction math plus groundedness citations."
        },
        {
          label: "Exam Traps",
          text: "On open-book AI-103 exam day, eliminate wrong options immediately using five invariable disqualifiers: API keys instead of Managed Identity, prompt instructions enforcing ACLs, fine-tuning used for weekly changing data, high OCR confidence skipping math audits, and auto-approved writes without immutable digests or deduplication."
        },
        {
          label: "Quick Check",
          text: "Review the six release gates in release_gate.py: allow authorized single writes, suppress duplicate replays once, reject revoked, expired, or unscreened evidence, protect private telemetry, and keep interruption 95th-percentile latency below 500 milliseconds."
        }
      ]
    }
  };

  let synth = typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null;
  let Utterance = typeof window !== "undefined" && "SpeechSynthesisUtterance" in window ? window.SpeechSynthesisUtterance : null;
  let voices = [];
  let voicesBound = false;
  let activeModuleId = null;
  let currentChapter = 0;
  let isPlaying = false;
  let isPaused = false;
  let rate = 1.0;
  let fallbackTimer = null;
  let mountRef = null;
  let playToken = 0;

  function pickPreferredVoice(list) {
    if (!list || !list.length) return null;
    const id = v => `${v.name || ""} ${v.voiceURI || ""}`.toLowerCase();
    return (
      list.find(v => id(v).includes("google uk english female")) ||
      list.find(v => /^en[-_]gb$/i.test(v.lang) && /female|kate|serena|martha|sonia|libby|hazel|susan|stephanie/i.test(id(v))) ||
      list.find(v => /^en[-_]gb$/i.test(v.lang)) ||
      list.find(v => /^en/i.test(v.lang)) ||
      list[0]
    );
  }

  function loadVoices() {
    if (!synth || typeof synth.getVoices !== "function") return;
    const raw = synth.getVoices() || [];
    if (raw.length) voices = raw.slice();
  }

  function clearFallbackTimer() {
    if (fallbackTimer) {
      clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
  }

  function stop() {
    playToken++;
    clearFallbackTimer();
    isPlaying = false;
    isPaused = false;
    if (synth && typeof synth.cancel === "function") {
      try { synth.cancel(); } catch {}
    }
    if (mountRef && mountRef.isConnected) syncUI();
  }

  function stopIfModuleChanged(nextView, nextModId) {
    if (nextView !== "module" || activeModuleId !== nextModId) {
      if (isPlaying || isPaused) stop();
    }
  }

  function speakChapter(idx) {
    const script = SCRIPTS[activeModuleId];
    if (!script) return;
    const ch = script.chapters[idx];
    if (!ch) { stop(); return; }

    currentChapter = idx;
    playToken++;
    const token = playToken;
    clearFallbackTimer();
    isPlaying = true;
    isPaused = false;
    window.AI103_VIDEO?.close?.();
    syncUI();

    if (synth && Utterance) {
      try { synth.cancel(); } catch {}
      if (!voices.length) loadVoices();
      const chosen = pickPreferredVoice(voices);
      const utt = new Utterance(`${ch.label}. ${ch.text}`);
      utt.rate = rate;
      utt.lang = (chosen && chosen.lang) || "en-GB";
      if (chosen) utt.voice = chosen;
      utt.onend = () => {
        if (token !== playToken || !isPlaying || isPaused) return;
        if (currentChapter < script.chapters.length - 1) speakChapter(currentChapter + 1);
        else stop();
      };
      utt.onerror = () => {
        if (token !== playToken) return;
        stop();
      };
      try {
        synth.speak(utt);
        return;
      } catch {}
    }

    // Graceful Read-Along timed fallback when speechSynthesis is absent (e.g. headless DOM)
    const words = ch.text.split(/\s+/).length;
    const ms = Math.max(4000, Math.round((words / 2.6 / rate) * 1000));
    fallbackTimer = setTimeout(() => {
      if (token !== playToken || !isPlaying || isPaused) return;
      if (currentChapter < script.chapters.length - 1) speakChapter(currentChapter + 1);
      else stop();
    }, ms);
  }

  function togglePlay() {
    const script = SCRIPTS[activeModuleId];
    if (!script) return;
    if (isPlaying && !isPaused) {
      isPaused = true;
      clearFallbackTimer();
      if (synth && typeof synth.pause === "function") {
        try { synth.pause(); } catch {}
      }
      syncUI();
      return;
    }
    if (isPlaying && isPaused) {
      isPaused = false;
      if (synth && typeof synth.resume === "function" && synth.paused) {
        try { synth.resume(); syncUI(); return; } catch {}
      }
      speakChapter(currentChapter);
      return;
    }
    speakChapter(currentChapter);
  }

  function syncUI() {
    if (!mountRef || !mountRef.isConnected) return;
    const script = SCRIPTS[activeModuleId];
    if (!script) return;
    const ch = script.chapters[currentChapter];
    const playBtn = mountRef.querySelector("#audio-play");
    const stopBtn = mountRef.querySelector("#audio-stop");
    const prevBtn = mountRef.querySelector("#audio-prev");
    const nextBtn = mountRef.querySelector("#audio-next");
    const status = mountRef.querySelector("#audio-status");

    if (playBtn) {
      playBtn.setAttribute("aria-pressed", String(isPlaying && !isPaused));
      playBtn.classList.toggle("active", isPlaying && !isPaused);
      playBtn.textContent = isPlaying && !isPaused ? "⏸ Pause audio" : (isPaused ? "▶ Resume audio" : "▶ Listen to module");
    }
    if (stopBtn) stopBtn.disabled = !isPlaying && !isPaused;
    if (prevBtn) prevBtn.disabled = currentChapter === 0;
    if (nextBtn) nextBtn.disabled = currentChapter >= script.chapters.length - 1;
    if (status) {
      const prefix = isPlaying && !isPaused ? (synth ? "Speaking" : "Read-along") : (isPaused ? "Paused" : "Ready");
      status.textContent = `${prefix} · Part ${currentChapter + 1}/${script.chapters.length}: ${ch.label}`;
    }
    mountRef.querySelectorAll("[data-achap]").forEach(btn => {
      const idx = Number(btn.getAttribute("data-achap"));
      const cur = idx === currentChapter;
      btn.classList.toggle("active", cur);
      btn.setAttribute("aria-current", cur ? "true" : "false");
    });
    const activeCopy = mountRef.querySelector("#audio-active-text");
    if (activeCopy) activeCopy.textContent = ch.text;
  }

  function render(container, modId) {
    if (!container) return;
    const script = SCRIPTS[modId];
    if (!script) return;

    if (activeModuleId !== modId) {
      if (isPlaying || isPaused) stop();
      activeModuleId = modId;
      currentChapter = 0;
    }
    mountRef = container;

    if (synth && !voicesBound) {
      voicesBound = true;
      loadVoices();
      if (typeof synth.addEventListener === "function") synth.addEventListener("voiceschanged", loadVoices);
      else if ("onvoiceschanged" in synth) synth.onvoiceschanged = loadVoices;
    } else if (synth) {
      loadVoices();
    }

    const ch = script.chapters[currentChapter];
    const synthNote = synth
      ? "Default voice: Google UK English Female (en-GB) when available in your browser. Switch chapters or adjust speed anytime."
      : "Browser speech playback is unavailable in this environment — use Read-Along or read the chapter script below.";

    container.innerHTML = `
      <div class="audio-player-head">
        <div class="audio-meta">
          <span class="diagram-badge">Audio Explainer · 4 Parts</span>
          <div>
            <strong>${esc(script.title)}</strong>
            <div class="audio-status-line" id="audio-status" role="status">Ready · Part 1/${script.chapters.length}: ${esc(ch.label)}</div>
          </div>
        </div>
        <div class="audio-controls">
          <button type="button" class="primary-btn audio-play-btn" id="audio-play" aria-pressed="false">▶ Listen to module</button>
          <button type="button" class="sim-btn" id="audio-prev" aria-label="Previous chapter">←</button>
          <button type="button" class="sim-btn" id="audio-next" aria-label="Next chapter">→</button>
          <button type="button" class="sim-btn" id="audio-stop" disabled>Stop</button>
          <label class="audio-select-wrap" for="audio-rate">Speed
            <select id="audio-rate" class="select-input">
              ${[0.85, 1, 1.15, 1.3, 1.5].map(r => `<option value="${r}" ${r === rate ? "selected" : ""}>${r}x</option>`).join("")}
            </select>
          </label>
        </div>
      </div>
      <div class="audio-chapters" role="group" aria-label="Audio explanation chapters">
        ${script.chapters.map((c, idx) => `
          <button type="button" class="anim-step-pill ${idx === currentChapter ? "active" : ""}" data-achap="${idx}" aria-current="${idx === currentChapter ? "true" : "false"}">
            <span>${idx + 1}</span><span>${esc(c.label)}</span>
          </button>
        `).join("")}
      </div>
      <details class="audio-transcript-box" id="audio-transcript">
        <summary>Read spoken explanation script (${script.chapters.length} parts)</summary>
        <div class="audio-script-body prose">
          <p class="audio-active-para" id="audio-active-text">${esc(ch.text)}</p>
          <p class="audio-hint">${esc(synthNote)}</p>
          <div class="audio-all-chapters">
            ${script.chapters.map((c, idx) => `
              <div class="audio-chap-item">
                <strong>${idx + 1}. ${esc(c.label)}</strong>
                <p>${esc(c.text)}</p>
              </div>
            `).join("")}
          </div>
        </div>
      </details>
    `;

    container.querySelector("#audio-play").onclick = togglePlay;
    container.querySelector("#audio-stop").onclick = stop;
    container.querySelector("#audio-prev").onclick = () => {
      if (currentChapter > 0) speakOrSelect(currentChapter - 1);
    };
    container.querySelector("#audio-next").onclick = () => {
      if (currentChapter < script.chapters.length - 1) speakOrSelect(currentChapter + 1);
    };
    container.querySelectorAll("[data-achap]").forEach(btn => {
      btn.onclick = () => speakOrSelect(Number(btn.getAttribute("data-achap")));
    });
    container.querySelector("#audio-rate").onchange = e => {
      rate = Number(e.target.value) || 1;
      if (isPlaying && !isPaused) speakChapter(currentChapter);
    };

    syncUI();
  }

  function speakOrSelect(idx) {
    if (isPlaying && !isPaused) speakChapter(idx);
    else {
      if (isPaused) stop();
      currentChapter = idx;
      syncUI();
    }
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  if (typeof window !== "undefined") {
    window.addEventListener("beforeunload", stop);
  }

  return { render, stop, stopIfModuleChanged, scripts: SCRIPTS };
})();
