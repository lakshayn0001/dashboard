/* Beginner notes for website modules 1–15. Original lesson data is unchanged. */
window.AI103_TEACH_MODULES = {
  1: {
    title: "A Foundry account is a secured front door",
    promise: "After this lesson you can point at the Foundry account, the project, the private network, and the role that lets an application in. You can explain a 403 without turning the network back on.",
    bridge: "NordVault is the bank in the original module. Meridian Freight needs the same front door for its return assistant: one project endpoint, no API keys, and a private path from the API to Foundry, Search, and Storage.",
    prerequisites: ["f-http", "f-azure", "f-identity"],
    concepts: [
      {
        id: "m1-hierarchy",
        title: "The Foundry account and the project",
        terms: [["Foundry account", "The Azure resource of kind AIServices. It holds projects, deployments, and network settings."], ["Foundry project", "A child of the account. The application endpoint includes the project name. It is not a separate subscription."]],
        card: ["What URL does AIProjectClient expect?", "The project endpoint, shaped like https://<account>.services.ai.azure.com/api/projects/<project>, not a storage URL and not a resource id."],
        what: "Microsoft Foundry is the place you create AI projects and model deployments. The account is the Azure resource. The project is a named workspace inside that account. Your Python client connects to the project endpoint.\n\nOlder hub-based projects came from Azure Machine Learning workspace patterns and used connection strings. New work uses the Foundry account and `AIProjectClient` with an endpoint and a credential. The original module table compares those shapes. Use the current shape unless you must keep an existing machine-learning training cluster.",
        why: "The account is where you turn off public network access and local keys. The project is what the application names. If you secure only one of them, or you point the SDK at the wrong URL, the rest of the course's samples fail before the model runs.\n\nBilling and quota attach to the account's deployments. The project organizes agents and connections. You need both words.",
        without: "The team treats the portal blade, the account, and the project as one blob. They copy a hub connection string into the new SDK. The client fails. Someone creates a second account in another region to \"start clean\" and leaves the first one billing. Developers do not know which endpoint the container app uses.",
        how: [
          "Create the Foundry account in the approved region and resource group.",
          "Create a project inside it and copy the project endpoint.",
          "Create model deployments on the account. The project uses those deployments.",
          "Connect Search or Storage as separate resources. A connection is a pointer plus its own permissions.",
          "Point `AIProjectClient` at the project endpoint with a credential.",
          "List deployments as a first test. A list is a read. It proves identity and network before you send documents."
        ],
        example: "NordVault's lending assistant uses one account in Sweden Central and one project named for the copilot. Meridian's lab uses the same shape with different names. The API stores only the project endpoint in its settings. The resource id is stored in the deployment pipeline, because creating resources and calling the model are different permissions.",
        diagram: [
          { name: "Subscription and resource group", detail: "Where the bill and the cleanup boundary live." },
          { name: "Foundry account", detail: "Kind AIServices. Network, keys, and model deployments are controlled here." },
          { name: "Project", detail: "The path segment in the endpoint. Agents and app settings point here." },
          { name: "Connections", detail: "Named links to Search, Storage, or other tools. Each target still has its own firewall and roles." }
        ],
        flow: [
          { name: "Pipeline creates the account", detail: "A management-plane call using a deployer's identity." },
          { name: "Pipeline creates the project", detail: "The project endpoint becomes a configuration value." },
          { name: "App calls the endpoint", detail: "A data-plane call using the app's managed identity." },
          { name: "Foundry answers", detail: "Metadata or a model response. Failure status stays on this hop." }
        ],
        handsOn: "In the portal, open the Foundry resource and find the project endpoint. Write it next to the resource id. They should not look alike. Then read the Module 1 CLI sample. The first command creates the account. A later command creates the project. Disabling local auth is a separate update, not a side effect of creation.\n\nIf you have no sandbox, draw the boxes and label which identity creates them and which identity calls them.",
        production: "One production account per environment is easier to lock than a shared playground. Names are part of the public host name, so they must be unique and must not reveal secrets. Enable project management only where an administrator expects projects to be created. Record the region. Moving an account later is not a rename.",
        mistakes: [
          ["from_connection_string on a new SDK", "The snippet is from a hub-based preview.", "Use endpoint plus credential on azure-ai-projects 2.x."],
          ["Project name guessed in the URL", "The path does not match the created project.", "Copy the endpoint from the portal or the create command's result."],
          ["Connection assumed to share the account firewall", "Search is still public.", "Open the connected resource and check its own network settings."]
        ],
        exam: "The setup objectives ask you to design the infrastructure and choose deployment options. Know the current account-and-project model well enough to reject a hub connection string when the question says new Foundry work. Know that the project endpoint is what the application configures.",
        check: {
          scenario: "A script passes `/subscriptions/.../providers/Microsoft.CognitiveServices/accounts/fv-lab` to `AIProjectClient`.",
          question: "What is wrong?",
          options: [
            ["A", "Nothing. The resource id is the project endpoint."],
            ["B", "The client needs the project HTTPS endpoint, not the management resource id."],
            ["C", "The script must also embed an API key in the resource id."],
            ["D", "The region must be removed from Azure before the client works."]
          ],
          correct: "B",
          why: "The resource id identifies the resource to Azure management APIs. The SDK's endpoint is the data-plane project URL."
        },
        refs: [["Foundry RBAC and projects", "https://learn.microsoft.com/en-us/azure/foundry/concepts/rbac-foundry"]]
      },
      {
        id: "m1-network",
        title: "Private access and a role for each hop",
        terms: [["Private endpoint", "A private IP in your virtual network that connects to an Azure service."], ["Private DNS zone", "The record that makes the service host name resolve to that private IP from inside the network."], ["disableLocalAuth", "A setting that rejects API keys so callers must use Entra ID."]],
        card: ["Why does the app get 403 after public access is disabled?", "The host name still resolves to a public address the firewall rejects, or the private DNS zone is not linked to the app's virtual network."],
        what: "Turning off public network access means the Foundry endpoint no longer accepts data-plane calls from the public internet. A private endpoint gives the service an address inside your virtual network. Private DNS makes the usual host name resolve to that private address. If DNS still returns the public address, the SDK connects to a door that is locked.\n\nThe same pattern applies to Search and Storage. Inbound protection does not automatically give Foundry a path out to those services. The agent or indexer needs its own outbound path and its own role.",
        why: "Banks and freight companies cannot put case files on a public endpoint because a sample used a key. The exam describes exactly this failure: public access disabled, the client resolves a public IP, and Search also fails after the first hop is fixed. Two defects need two fixes.",
        without: "Developers turn public access back on and allow every IP because the portal playground stopped loading. The playground failed because their laptops are outside the virtual network. The data plane is then public again. Keys are re-enabled so a laptop can skip Entra ID. The security design exists only in a slide.",
        how: [
          "Create the private endpoint in the application subnet's virtual network.",
          "Link the private DNS zone to that virtual network so the host name resolves privately.",
          "Repeat for Search and Storage zones, not only the Foundry zone.",
          "Disable local authentication after a keyless call works from inside the network.",
          "Assign the app identity a Foundry role and a separate Search data role.",
          "Give operators a VPN, Bastion, or peered admin path. Do not open the data plane to the internet for the portal."
        ],
        example: "NordVault's container app sits in a peered network. Its managed identity calls Foundry through the private endpoint and queries Search through Search's private endpoint. Meridian's depot API should copy that drawing. An employee on a cafe network never receives a Foundry key. They call Meridian's API, which is the only component in the private network.",
        diagram: [
          { name: "App subnet", detail: "Where the Python process runs. DNS queries originate here." },
          { name: "Private DNS", detail: "Resolves the Foundry and Search host names to private IPs." },
          { name: "Private endpoints", detail: "One per service. A Foundry endpoint does not protect Search." },
          { name: "RBAC", detail: "Roles on each target for the identity that actually makes the call." }
        ],
        flow: [
          { name: "DNS lookup", detail: "The SDK asks for the IP of the project host." },
          { name: "Private connection", detail: "Traffic goes to the private endpoint if the IP is private." },
          { name: "Token check", detail: "Entra ID already issued a token. Foundry checks the role." },
          { name: "Downstream call", detail: "A tool call to Search repeats DNS, network, and RBAC for Search." }
        ],
        handsOn: "Read the Module 1 CLI sample before you run it. `az cognitiveservices account create` creates the account. The update command sets `disableLocalAuth` and `publicNetworkAccess`. The role assignment uses a role id and a principal id. The private-endpoint command targets the account and a subnet.\n\nThese commands change a real subscription. Run them only in a sandbox whose id you have just printed with `az account show`. The original quiz's correct pair is private DNS for the Foundry zones plus a Search path and Search reader role. Opening the network to `0.0.0.0/0` is the trap.",
        production: "Approve private endpoints. Link DNS to every network that must resolve the name, including build agents if they call the data plane. Test from the app subnet, not only from a laptop. Monitor certificate and DNS changes. A private endpoint has its own cost. Budget it with the rest of the landing zone. Document how operators reach logs when the portal data plane is private.",
        mistakes: [
          ["403 after a correct role", "DNS still returns the public IP.", "From the app network, resolve the host and confirm it is the private address."],
          ["Portal works, app fails", "The developer VPN is up and the app subnet is not linked to DNS.", "Test from the same subnet as the workload."],
          ["Key reintroduced", "Local auth was turned back on to save time.", "Keep it off once the managed identity succeeds. Fix the identity instead."],
          ["Search 403 after Foundry 200", "Only the Foundry role was assigned.", "Assign the search data role on the search resource to the calling identity."]
        ],
        exam: "Plan-and-manage questions use private networking and keyless access as constraints. Any option that enables public access for everyone, stores a key, or assigns Owner fails the constraint even if the call would succeed. Remember inbound and outbound as separate designs.",
        check: {
          scenario: "Public access is disabled. `nslookup` on the app subnet shows a public IP for the Foundry host. The managed identity has the Foundry role.",
          question: "What do you fix first?",
          options: [
            ["A", "The private DNS zone link so the host resolves to the private endpoint."],
            ["B", "Remove the role so the error message changes."],
            ["C", "Put the API key in the prompt."],
            ["D", "Delete the virtual network and call Foundry from the public internet."]
          ],
          correct: "A",
          why: "The role cannot help if the packet goes to the locked public address. DNS is the defect the lookup just showed."
        }
      }
    ],
    lab: {
      objective: "Prove you can name the account, project, identity, and network path. Optionally create them in a sandbox. The offline goal is a diagram and a predicted status code for a missing DNS link and a missing Search role.",
      prerequisites: "Foundations on HTTP, Azure resources, and identity. Azure CLI only if you are allowed to create resources. Python 3.11 if you run the client.",
      resources: "A sandbox subscription, a resource group, a virtual network and subnet if you practice private endpoints, a Foundry account and project, and later a Search service. No production subscription.",
      portal: "Create the Foundry resource in the approved region. Open Networking and Identity only after you know the current blade names on Microsoft Learn. Copy the project endpoint from the project, not the resource id from the address bar. Record keys only to confirm you intend to disable them.",
      cli: "The sample's create command makes the account. The update command turns off keys and public access. The project create command makes the child project. The role command binds a principal to a role at the account scope. The private-endpoint command places a network interface in your subnet. Run them only after `az account show` matches the sandbox. Each command is a change you must be allowed to make.",
      sdk: "The Python sample constructs `DefaultAzureCredential` and `AIProjectClient`, lists deployments, and lists connections. A 403 branch in the sample tells you to check both the role and the private path. It does not turn public access back on.",
      env: "Set `FOUNDRY_PROJECT_ENDPOINT` in the shell. Install `azure-identity` and `azure-ai-projects` in a virtual environment. Do not commit the endpoint if it is considered internal, and never commit a key.",
      auth: "Developer laptop: `az login` to the sandbox tenant. Hosted app: a managed identity. The identity that creates resources is not the identity that serves users.",
      expected: "From the app network, a keyless list of deployments succeeds. From the public internet, the same call fails when public access is off. Search fails until its own private path and data role exist.",
      verify: "Resolve the host from the app subnet. Read the role assignment scope. Call Foundry and Search separately so one success cannot hide the other failure.",
      security: "Disable local keys only after Entra ID works. Do not assign Owner. Do not paste tokens into tickets. Keep the portal admin path on the company network.",
      cost: "The account, private endpoint, Search, and any model deployment can charge the subscription while idle. The offline diagram costs nothing.",
      cleanup: "Delete the lab resource group only after you list its resources and confirm none are shared. Removing the Python environment does not remove Azure resources.",
      errors: [
        ["403 and a public IP", "Private DNS is not linked.", "Link the zone and retest from the subnet."],
        ["AuthorizationFailed on create", "Your user may not create resources in that subscription.", "Stop. Ask the subscription owner. Do not switch to a personal tenant."],
        ["Empty deployment list", "Nothing is deployed yet, or the identity cannot see deployments.", "Check the role and whether a deployment was created in this account."]
      ]
    }
  },
  2: {
    title: "Pick a model deployment the contract allows",
    promise: "You can choose a model and a deployment type from a constraint: data location, burst traffic, steady traffic, and what happens at HTTP 429.",
    bridge: "AeroDesk is the high-volume support platform in the original module. Meridian's depot assistant is smaller, but the same choice appears: EU data stays in an EU data zone, and a busy morning must not silently spill into a forbidden region.",
    prerequisites: ["f-azure", "f-genai"],
    concepts: [
      {
        id: "m2-choice",
        title: "A model is not a deployment",
        terms: [["Deployment", "A named, quota-bearing endpoint for a model version in your Foundry account."], ["Model router", "A deployment that can send a prompt to one of several approved models. It is still a deployment you configure and pay for."]],
        card: ["Why can two apps using the same model name behave differently?", "They can point at different deployments, versions, or SKUs. The application must call the deployment name you approved."],
        what: "The catalog offers large language models, smaller language models, multimodal models, and specialist tools. A catalog entry is not yet something your app can call. A deployment binds a model version to a name, a SKU, and a capacity in your account.\n\nA reasoning model can help with hard planning and costs more latency and tokens. A smaller model can classify routine text if you have measured it. A multimodal model accepts images plus text. A specialist service, such as Speech or Document Intelligence, is still the right tool when the exam scenario is transcription or a known form. The chat model does not replace that choice by being general.",
        why: "The first exam skill is to match the task to the model or tool. Teams that skip the match either overpay for a reasoning model on yes-or-no work or ask a chat model to be a system of record. Deployments also let you change the model behind a name in a controlled release, or keep the old name pinned while you test.",
        without: "The application calls whatever deployment a developer created last. A catalog update changes answers overnight. A proof of concept uses a global model on customer text that the contract says must stay in one geography. There is no record of the version that drafted a customer email.",
        how: [
          "Write the task: draft, extract, classify, see, hear, or decide.",
          "If the output must be an exact business fact, choose the system of record first and a model second.",
          "If the task is speech, documents, or a safety classification, check the specialist service before a general model.",
          "Choose a model version that supports the API you need, such as structured outputs or tools.",
          "Deploy it under a name the application will keep.",
          "Save the deployment name, model version, and SKU in the release record."
        ],
        example: "AeroDesk routes easy password resets to a cheaper deployment and hard contract questions to a stronger one, inside the EU data zone. Meridian can draft a return note with a small deployment and send invoice reading to Document Intelligence. The router is optional. An explicit choice in code is easier to test when the paths are few.",
        diagram: [
          { name: "Task", detail: "What the business step must produce and which errors are unacceptable." },
          { name: "Catalog model", detail: "A version with capabilities. It does nothing until it is deployed." },
          { name: "Deployment", detail: "Name, SKU, capacity, and region or data zone in your account." },
          { name: "Application", detail: "Calls the deployment name. It records the version that answered." }
        ],
        flow: [
          { name: "Request names a deployment", detail: "The model parameter in the SDK is the deployment name, not a wish for the newest model." },
          { name: "Foundry routes inside that deployment", detail: "A normal deployment runs one model. A router deployment applies its own policy." },
          { name: "Usage is metered", detail: "Tokens or provisioned time attach to that deployment." },
          { name: "You log the name", detail: "Incidents need the deployment, not only the word GPT." }
        ],
        handsOn: "Open the original comparison bullets in this module and write one Meridian task beside each: policy draft, invoice fields, photo of a damaged box, spoken depot call. Mark which ones are not a chat deployment. Then read the CLI that creates three deployments. Creating them does not wire automatic failover. Failover is a separate gateway or application decision.",
        production: "Pin versions in production. Test a new version on a second deployment name before you move traffic. Record retirement dates. The course already notes that some video models were retired. A catalog card can disappear. Do not promise a model the region does not offer.",
        mistakes: [
          ["Marketing name used in code", "The deployment was named differently.", "Call the deployment name. Keep a map from nickname to deployment."],
          ["One model for every task", "Selection was skipped.", "Split extract, transcribe, and draft. Measure quality on real cases."],
          ["Router treated as residency magic", "The pool included a global model.", "Restrict the router to models that meet the data-zone rule."]
        ],
        exam: "Choose among LLM, small model, multimodal model, and Foundry tools. The clue is the constraint in the question, not the newest model. If the question says exact fields from a known invoice layout, lean to an extraction service and a check, not a free-form essay.",
        check: {
          scenario: "Meridian must read a standard carrier invoice into fields and also draft a short note to the customer. Data must stay in the EU.",
          question: "Which design fits?",
          options: [
            ["A", "One global chat deployment does both tasks with no region control."],
            ["B", "An EU document extractor produces fields, an EU chat deployment drafts from those fields, and the application reconciles the totals."],
            ["C", "Fine-tune a model on one invoice and stop storing the file."],
            ["D", "Raise temperature so the same model becomes an OCR engine."]
          ],
          correct: "B",
          why: "Extraction and drafting are different jobs. Residency applies to both deployments. Reconciliation is application logic because a fluent total can still be wrong."
        }
      },
      {
        id: "m2-sku",
        title: "Where the request runs, and what 429 means",
        terms: [["SKU", "The billing and capacity plan for a deployment, such as Standard, Global Standard, Data Zone Standard, or provisioned throughput."], ["PTU", "Provisioned throughput unit. You pay for reserved capacity. You still have to test whether the reserved amount holds your peak."], ["429", "HTTP status meaning the service is throttling this caller. The request was understood and then refused for quota or rate."]],
        card: ["What is the difference between Data Zone Standard and Global Standard?", "Data Zone Standard keeps processing in a defined zone such as the EU or US. Global Standard may process in the global pool. Pick from the residency requirement, then compare latency and quota."],
        what: "A deployment SKU decides how you pay and where processing is allowed to happen. Standard is pay per token in one region. Global Standard draws on a global pool and is the wrong default when data must stay in one place. Data Zone Standard stays inside a zone such as the EU or the US. Provisioned throughput reserves capacity and is billed for that reservation, which can continue when traffic is quiet. Batch is for work that can wait, where the service supports it.\n\nThe original module table is the exam-oriented comparison. Read it after this explanation. Names and availability change, so confirm the SKU in the pricing and quota docs for your region before you create it.",
        why: "The business constraint is usually residency, a latency target, or a bill. Those map to SKUs more directly than they map to model brand names. HTTP 429 is the signal that the chosen capacity is exhausted. Retrying immediately makes the exhaustion worse. A gateway can spill from a full provisioned deployment to a pay-as-you-go deployment only if that second deployment is still inside the allowed zone.",
        without: "A global deployment is chosen because the sample worked. EU customer text leaves the zone. Or a team buys provisioned capacity sized on an average day and is throttled on Monday morning. Or they treat 429 as a bug in the prompt and double the calls.",
        how: [
          "Write the allowed processing geography first.",
          "Estimate requests per minute and tokens per minute, including retrieved text and retries.",
          "Choose provisioned capacity only for a load you can describe. Choose pay-as-you-go for uneven labs and spikes.",
          "If you need spillover, deploy a second SKU in the same allowed zone and route to it on purpose.",
          "On 429, read Retry-After, back off, and shed load. Do not tight-loop.",
          "Alert on throttle rate and on token spend per case."
        ],
        example: "AeroDesk keeps EU tenants on EU provisioned capacity with EU Standard as overflow. A request that would fall through to a global pool is deferred instead. Meridian's lab should use the smallest pay-as-you-go deployment in an allowed region and a hard monthly cap. A classroom does not need provisioned units.",
        diagram: [
          { name: "Tenant policy", detail: "The allowed zone. This is an input, not a model output." },
          { name: "Primary deployment", detail: "The SKU that should take the steady load." },
          { name: "Overflow in the same zone", detail: "Optional. Only if its processing boundary is still allowed." },
          { name: "Deferral", detail: "A queue or a polite failure when both are exhausted." }
        ],
        flow: [
          { name: "App sends the request", detail: "It names the primary deployment." },
          { name: "Service checks quota", detail: "Tokens per minute and requests per minute both matter." },
          { name: "429 or success", detail: "Success returns a body. 429 returns a throttle. Neither one is a 401." },
          { name: "Gateway or app decides", detail: "Retry later, send to the approved overflow, or stop." }
        ],
        handsOn: "Using the original table, write the SKU you would reject for an EU-only freight note. Then read the CLI sample that creates a provisioned deployment, a Data Zone Standard deployment, and a router. Do not run it unless the sandbox budget allows those SKUs. Provisioned capacity is the expensive line.\n\nFor a no-cost exercise, write a backoff plan: first 429 waits, second 429 switches only to a named EU deployment, third 429 tells the employee the draft is delayed.",
        production: "Quota is per deployment and per subscription, and increases are a process, not a code change. Put a token budget in front of the model for each product. Log 429 separately from 5xx. A retry storm after a deploy is a common outage pattern. Delete or scale down provisioned capacity at the end of a test. The hourly charge does not care that the notebook kernel stopped.",
        mistakes: [
          ["Global used for a residency constraint", "The sample default was global.", "Select Data Zone or regional SKU that matches the contract. Confirm failover stays inside it."],
          ["429 retried in a loop", "The client treated throttle like a dropped packet.", "Honor Retry-After and cap retries."],
          ["PTU sized from a single demo prompt", "The prompt had no retrieval text and no concurrency.", "Load-test with realistic prompts and the real number of tool calls."],
          ["Second deployment assumed to be automatic failover", "Create does not configure routing.", "Put an explicit gateway or application rule between them."]
        ],
        exam: "Deployment-option questions are constraint questions. Geography beats convenience. Provisioned throughput is for predictable load, not for a student lab. Batch is for delay-tolerant work. A 429 is capacity, not authentication. Spilling to a global endpoint can violate the same policy the provisioned deployment was bought to satisfy.",
        check: {
          scenario: "EU support traffic is throttled on an EU provisioned deployment. An engineer adds a Global Standard fallback so users see no errors.",
          question: "What is the problem?",
          options: [
            ["A", "There is no problem. Any SKU in the same subscription shares the EU boundary."],
            ["B", "Global processing can leave the EU zone, so it fails the residency constraint even though it hides the 429."],
            ["C", "HTTP 429 means the prompt is unsafe."],
            ["D", "Provisioned throughput cannot return 429, so the metric is false."]
          ],
          correct: "B",
          why: "Failover is part of the data path. A fallback outside the allowed zone breaks the requirement the primary deployment was meant to meet. Provisioned capacity can still throttle when the reserved amount is exceeded."
        }
      }
    ],
    lab: {
      objective: "Select a deployment SKU for a written constraint and explain a 429 plan. Optionally create a small pay-as-you-go deployment in a sandbox. Do not create provisioned capacity for practice.",
      prerequisites: "Foundation on generative tokens. Permission to read quota if you use a subscription.",
      resources: "A Foundry account from Module 1. A deployment only if you accept the token price. No production quota.",
      portal: "Open the model catalog, filter by the region or data zone you are allowed to use, and read the deployment dialog before you confirm. Record model version, SKU, and capacity units.",
      cli: "The sample uses `az cognitiveservices account deployment create` three times. Each call names the model, version, format, SKU, and capacity. Nothing in those three calls builds a fallback rule. The environment variables must be set from an approved plan, not typed from memory in a hurry.",
      sdk: "Call the deployment by the name you created. Log the deployment name on every response. If you implement backoff, cap the attempts.",
      env: "`FOUNDRY_ACCOUNT`, `RESOURCE_GROUP`, model name, version, and capacity variables as the sample documents. A wrong SKU name fails the CLI. Read the error. Do not guess a second SKU that leaves the zone.",
      auth: "Creating a deployment needs a management permission the application identity should not have. Calling it needs the data-plane role.",
      expected: "A written decision: chosen SKU, rejected SKU, and the user-visible behavior on 429. A live lab returns a deployment name you can call.",
      verify: "In the portal or CLI, show the SKU and region. Send one small prompt only after the budget is approved. Force a tiny quota only in a sandbox if you need to see a 429, and stop the loop.",
      security: "Do not send real customer text to a new deployment while you are still testing logging. Keep content recording off.",
      cost: "Provisioned SKUs and large capacities dominate cost. Global and standard charges follow tokens. Delete test deployments when you finish.",
      cleanup: "Delete the test deployments by name. Confirm you are not deleting a shared deployment in a shared account.",
      errors: [
        ["SKU not available in the region", "The model or SKU is not offered there.", "Choose a supported pair. Do not switch regions if the region was the requirement."],
        ["Quota exceeded on create", "The subscription has no remaining capacity.", "Request quota or reduce capacity. Do not create the deployment in a personal subscription."],
        ["429 on the first real prompt", "The capacity is smaller than the prompt.", "Shorten the prompt and add backoff. Do not raise temperature."]
      ]
    }
  }
};
