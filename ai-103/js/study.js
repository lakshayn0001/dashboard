// Study aids shared by the dashboard, guide and course search.
window.AI103_STUDY = (() => {
  const paths = {
    play:'M7 4v16l13-8z', bookmark:'M6 3h12v18l-6-4-6 4z',
    video:'M3 5h18v14H3zM10 9v6l5-3z',
    home:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    plan:'M5 5h14a2 2 0 0 1 2 2v13H3V7a2 2 0 0 1 2-2zm2-3v6m10-6v6M3 11h18M7 15h3m4 0h3',
    lab:'M8 3h8m-6 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
    network:'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4m-6 4v-4h12v4',
    grid:'M3 4h18v16H3zM3 10h18M3 15h18M10 4v16',
    quiz:'M8 5H4v16h16V5h-4m-8-2h8v4H8zM8 14l3 3 5-6',
    search:'M18 10.5a7.5 7.5 0 1 0-15 0 7.5 7.5 0 1 0 15 0ZM16 16l5 5',
    panel:'M3 4h18v16H3zM9 4v16', menu:'M3 5h18M3 12h18M3 19h18',
    sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
    moon:'M20.9 14.2A9 9 0 0 1 9.8 3.1a9 9 0 1 0 11.1 11.1Z',
    download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
    arrow:'M4 12h16m-6-6 6 6-6 6', right:'M9 6l6 6-6 6', external:'M6 18 18 6M6 6h12v12',
    time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
    shield:'M12 2 3 6v5c0 6 5 9 9 11 4-2 9-5 9-11V6zM8 12l3 3 5-6',
    agent:'M5 8h14q2 0 2 2v8q0 2-2 2H5q-2 0-2-2v-8q0-2 2-2ZM12 8V3m-2 0h4M8 12v2m8-2v2m-6 3h4M1 13h2m18 0h2',
    vision:'M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4M4 12q8-11 16 0-8 11-16 0Zm10 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
    voice:'M2 10v4m4-8v12m4-15v18m4-14v10m4-12v14m4-9v4',
    doc:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h6',
    layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
    guide:'M5 4h14v17H5zM8 2v4m8-4v4M9 11h6m-6 5h4',
    code:'M8 6l-6 6 6 6M16 6l6 6-6 6M14 3l-4 18',
    check:'M4 13l5 5L20 6'
  };
  const icon=(name,w=18)=>`<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
  const learn='https://learn.microsoft.com/en-us/';
  const links={
    guide:learn+'credentials/certifications/resources/study-guides/ai-103',
    exam:learn+'credentials/certifications/azure-ai-apps-and-agents-developer-associate/',
    score:learn+'credentials/certifications/exam-scoring-reports',
    experience:learn+'credentials/support/exam-duration-exam-experience',
    training:learn+'training/courses/ai-103t00',
    retired:learn+'azure/foundry/openai/concepts/retired-models',
    agentic:learn+'azure/ai-services/content-understanding/concepts/agentic-mode',
    roles:learn+'azure/foundry/concepts/rbac-foundry',
    search:learn+'azure/foundry/agents/how-to/tools/ai-search',
    endpoints:learn+'azure/foundry/agents/how-to/configure-agent',
  };
  const domains=[
    ['Plan and manage an Azure AI solution','shield',17,'Identity, deployment, operations and responsible AI'],
    ['Generative AI and agentic solutions','agent',20,'Responses, retrieval, agent tools and evaluation'],
    ['Computer vision','vision',8,'Image and video generation, visual evidence and safety'],
    ['Text analysis and speech','voice',8,'Language, translation and voice interactions'],
    ['Information extraction','doc',7,'Document understanding, indexing and grounding']
  ];
  const reference=[
    ['RBAC','Role-based access control','Identify the caller, the precise operation and the smallest scope. A management role can leave a data operation unauthorized.','skill-03-4'],
    ['RPM / TPM','Requests and tokens per minute','Measure both counters for each deployment. A short burst or a second tool round can exhaust one before the other.','skill-03-1'],
    ['PTU','Provisioned throughput unit','Size dedicated inference capacity against the model and workload. Load-test tail latency with realistic concurrency.','skill-02-2'],
    ['p95','95th percentile','Sort observations and take rank ceil(0.95 × n). In 100 timings, inspect the 95th fastest. Include queueing and retries.','skill-07-3'],
    ['RAG','Retrieval-augmented generation','Retrieve authorized, current evidence at request time. Grade candidate recall separately from answer support.','skill-05-2'],
    ['RRF','Reciprocal rank fusion','Combine ranked lists using position. A hybrid score is unsuitable as a probability of correctness.','skill-13-2'],
    ['MCP','Model Context Protocol','Connect a host to discoverable tools and resources. Check identity, permissions and arguments at the tool boundary.','module/7'],
    ['A2A','Agent-to-agent protocol','Delegate a task between agents. Define who owns the result, the handoff limit and the failure path.','module/8'],
    ['HITL','Human in the loop','Bind a reviewer decision to exact content, recipient, revision and expiry. Recheck permissions at execution.','skill-04-4'],
    ['PII','Personally identifiable information','Redact before model calls and logs. Recheck the sanitized output for residual identifiers.','skill-11-2'],
    ['WER','Word error rate','Divide substitutions, insertions and deletions by reference words. Track station or service number matches separately.','skill-12-2'],
    ['OCR','Optical character recognition','Read characters from the image. Retain layout and a page location to establish which row owns a value.','skill-14-1'],
    ['IoU','Intersection over union','Compare two regions by dividing their overlap area by their union. Test small defects separately.','skill-09-8'],
    ['ACL','Access control list','Propagate source permissions to every child chunk. Reapply authorization on reads, cache hits and citation links.','skill-13-5']
  ];
  const essentials=`### What to expect on exam day

Microsoft lists **100 minutes** for AI-103. The [certification page](${links.exam}) links to the sandbox and the separate Microsoft practice assessment. An exam can include interactive tasks. These original course cases rehearse design choices and do not predict the live question count.

You can open Microsoft Learn inside the role-based exam. The timer continues. Practice finding the relevant SDK or service page, then return to the question. Read the [exam experience guidance](${links.experience}) for access limits and breaks.

Microsoft uses a [scaled score](${links.score}) with a passing mark of **700**. A raw percentage cannot establish a scaled score. This course reports correct answers and review topics. It cannot predict your certification result.

### What changed in Foundry

- **Video generation.** Azure Sora 2 deployments are on the [retired model list](${links.retired}). Practice async job IDs, deadlines and reconciliation using the [video exercise](#skill-08-2). Check current provider terms before transferring media.
- **Content Understanding.** Historical pro mode is retired. [Agentic mode](${links.agentic}) uses a different preview contract. One input file can contain related logical documents. [Compare the modes](#skill-09-7) before selecting a production path.
- **Agent versions.** A [pinned default](${links.endpoints}) changes routing. An authorized client can request another available version. Keep an unapproved candidate in an isolated environment.
- **Search identities.** Compare [Foundry roles](${links.roles}) with the [built-in search tool prerequisites](${links.search}). A direct SearchClient reader and the managed tool can use different principals and roles.

### How to validate a design

1. Write the hard requirement first. Name the processing boundary, who can invoke the endpoint, what evidence is current and which operation needs approval.
2. Replay a valid request and an unauthorized one. Record returned chunk IDs, source revision, elapsed time and disposition without recording private prompts.
3. Remove a dependency. Verify that the workflow defers, abstains or requests review. Record the recovery condition and cleanup owner.

See the [official study guide](${links.guide}) and the [Microsoft Learn training course](${links.training}) before scheduling your exam.`;
  return {icon,links,domains,reference,essentials};
})();
