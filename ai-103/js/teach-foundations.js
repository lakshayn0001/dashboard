/* Prerequisite lessons. Loaded before js/teach.js. */
window.AI103_TEACH_FOUNDATIONS = [
  {
    id: "f-http",
    title: "Programs talk through requests",
    terms: [
      ["API", "A published way for one program to ask another program to do something. The caller does not need the other program's source code."],
      ["HTTP", "The common language web applications use to send a request and receive a response over the network."],
      ["REST API", "An HTTP API whose URLs identify resources, such as a project or a document. Azure service docs use this name for their HTTP interfaces."],
      ["JSON", "A text format for structured data. Objects use braces and lists use square brackets. Azure APIs send and receive JSON."],
      ["Status code", "A number in the HTTP response. 200 means success. 401 means the caller is not authenticated. 403 means the caller is known but not allowed. 404 means the resource was not found. 429 means the caller sent too many requests. 500 means the service failed."]
    ],
    card: ["What is the difference between HTTP 401 and HTTP 403?", "401 means the service does not accept the caller's identity. 403 means the identity is known, but it is not allowed to do this action."],
    what: "A web application is more than one program. The page in the browser is a client. The program that answers it is a server. They do not share memory. The client sends an HTTP request. The server sends an HTTP response.\n\nAn HTTP request has a method, a URL, headers, and sometimes a body. GET reads. POST sends data to create a result or start work. PUT and PATCH update. DELETE removes. The URL names the resource. Headers carry extra facts, such as the content type and the caller's token. The body carries the payload, often JSON.\n\nThe response has a status code, headers, and a body. Your Python code must read the status before it trusts the body. A body can look like an answer and still be an error.",
    why: "Every Azure AI service in this course is a program running somewhere else. Your application reaches it with HTTPS, which is HTTP with encryption. If you understand a request, you can read a failed lab. You can see whether the failure is the address, the identity, the permission, the quota, or the service itself.\n\nMicrosoft documents both a REST API and a Python SDK for the same service. The SDK builds the HTTP request for you. When the SDK raises an error, the status code underneath is still the thing you diagnose.",
    without: "Without a clear request and response, a team says \"the AI is down\" for every failure. A wrong URL, a missing token, a forbidden role, and a model that refused the prompt look the same in a screenshot of a stack trace. Operators retry blindly. They sometimes paste a key into a file because they cannot tell authentication from a bug in the prompt.",
    howIntro: "Follow one call in this order. Skip a step and the later error message points at the wrong layer.",
    how: [
      "The client builds a URL, such as the Foundry project endpoint plus a path for the operation.",
      "The client puts the payload in JSON and sets the header Content-Type to application/json.",
      "The client asks Microsoft Entra ID for an access token and puts it in the Authorization header as Bearer, followed by the token.",
      "The network delivers the request. DNS turns the host name into an IP address. A private endpoint only works if that IP is the private one.",
      "The service checks the token, checks the role, checks the quota, then does the work.",
      "The service returns a status code and a JSON body. The SDK turns that body into Python objects, or raises an exception that still contains the status."
    ],
    example: "Meridian Freight has an internal website for depot staff. A staff member opens a return case. The browser sends HTTPS to the company's Python API. That API is the only component allowed to call Microsoft Foundry. The browser never holds a Foundry credential. The Python API calls Foundry, receives JSON, and returns a smaller JSON document to the browser: a draft note, the citation ids, and a review status.\n\nThat split matters. The browser is an untrusted place. The API server is where the company checks who the employee is and which depot they may see.",
    diagram: [
      { name: "Browser", detail: "The staff member's browser sends the question and the employee's session cookie to the company API. It does not call Foundry directly." },
      { name: "Company API", detail: "A Python process on Azure. It checks the session, builds the Foundry request, and decides what the browser is allowed to see." },
      { name: "HTTPS", detail: "Encrypted HTTP. The request contains a method, a URL, headers, and a JSON body. The response contains a status code and a JSON body." },
      { name: "Foundry", detail: "Microsoft's service. It authenticates the API's identity, authorizes the action, and returns the model result or an error." }
    ],
    flow: [
      { name: "Staff submits", detail: "POST /cases/R-24/draft with the question text. The company API receives it." },
      { name: "API checks the session", detail: "If the session is missing, the API returns 401 to the browser and never calls Foundry." },
      { name: "API calls Foundry", detail: "The API sends its own token. Foundry returns 200 with a draft, or 403, 429, or another status." },
      { name: "API answers the browser", detail: "The browser receives a company response. A Foundry 429 can become a calm \"try again\" message, with the original status written to logs." }
    ],
    handsOn: "You can see this shape without Azure. In a terminal, run a local request and read the status.\n\n`python3 -c \"import urllib.request; r=urllib.request.urlopen('https://learn.microsoft.com/'); print(r.status, r.getheader('content-type'))\"`\n\nYou should see status 200 and an HTML content type. That is a GET with no body. A Foundry call is the same pattern with a different host, a token header, and a JSON body. Do not send company documents to a URL you do not control.",
    code: {
      language: "python",
      title: "Read the status before the body",
      code: "import json\nimport urllib.request\n\nrequest = urllib.request.Request(\n    \"https://example.com/api/cases/R-24\",\n    data=json.dumps({\"question\": \"What is the return window?\"}).encode(),\n    headers={\"Content-Type\": \"application/json\"},\n    method=\"POST\",\n)\n# A real company call also sends Authorization: Bearer <token>.\n# Open the response and branch on status before parsing a success body.",
      notes: [
        { label: "Request", says: "This object is the HTTP request: URL, body, headers, and method. Nothing is sent until a library opens it." },
        { label: "json.dumps", says: "Turns a Python dictionary into JSON text. The service cannot read a Python dictionary on the wire." },
        { label: "Content-Type", says: "Tells the server that the body is JSON. A missing or wrong type can produce a 400-class error before the model runs." },
        { label: "Authorization", says: "The comment marks the header you add after Entra ID issues a token. A token is not a password you invent." }
      ]
    },
    production: "Log the method, the host, the path, the status, and a correlation id. Do not log the full Authorization header, customer documents, or raw prompts in production. Time out the call. A stuck request holds a worker and can create a second spend when a user retries. Return a stable error to the client. Keep the vendor status for operators.\n\nUse HTTPS only. Treat any URL that comes from a model or a document as data, not as an address your server should call.",
    mistakes: [
      ["401 Unauthorized", "The token is missing, expired, or for the wrong audience.", "Sign in again or use the resource's managed identity. Confirm the token is for the Azure service you are calling."],
      ["403 Forbidden", "The identity is accepted, but the role or the network blocks the action.", "Check the role at the resource scope and whether DNS reached a private endpoint."],
      ["200 with a wrong answer", "The HTTP call worked. The model or the retrieved text was wrong.", "Do not retry the same call as if it were a network error. Inspect the evidence and the prompt."],
      ["Timeout with no status", "The client stopped waiting, or a firewall dropped the packet.", "Record the timeout separately from a 500. A retry can duplicate a side effect if the first call actually finished."]
    ],
    exam: "AI-103 does not ask you to recite the HTTP specification. It does describe failures that are status codes in disguise: a key rejected because local authentication is disabled, a private endpoint that still resolves to a public IP, and a caller whose role cannot read an index. When two fixes are listed, reject the one that makes the call succeed by removing the security control.",
    check: {
      scenario: "Meridian Freight's API receives HTTP 403 from Azure AI Search. The same identity can call the Foundry project endpoint and receive HTTP 200.",
      question: "Which explanation fits these two results?",
      options: [
        ["A", "The search service is deleted, so the client should create a new subscription."],
        ["B", "The identity is authenticated, but it is not allowed to query that search index, or the search network path is blocked."],
        ["C", "HTTP 403 means the JSON body was empty, so the client should send the API key in the question text."],
        ["D", "The model hallucinated a 403, so the client should raise the temperature and call again."]
      ],
      correct: "B",
      why: "A successful Foundry call shows that the process can get a token. Search is a different resource. It needs its own role and its own network path. A 403 is authorization or network policy, not a missing model fact."
    },
    refs: [["HTTP status codes in the REST guidelines", "https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design"]]
  },
  {
    id: "f-azure",
    title: "What an Azure resource actually is",
    terms: [
      ["Subscription", "The billing and administration boundary for a set of Azure resources. A company often has more than one."],
      ["Resource group", "A named container for related resources. You can grant access and delete lab resources at this boundary."],
      ["Resource", "One Azure service instance, such as a Foundry account, a search service, or a storage account. It has a name, a region, a type, and an id."],
      ["Region", "The geographic Azure location where a resource is created, such as Sweden Central. The region is not always the only place processing may occur."],
      ["Resource id", "The full Azure path of a resource. Role assignments and CLI updates target this id so you do not change a resource with a similar name."]
    ],
    card: ["What is the difference between a resource group and a resource?", "A resource is one service instance. A resource group is the container that holds resources so you can manage access and deletion together."],
    what: "Azure is Microsoft's cloud. You do not install Foundry on your laptop as the production service. You create resources in a subscription. Each resource is a managed instance of a service: compute, storage, search, or an AI account.\n\nThe Azure portal is the website that creates and inspects those resources. The Azure CLI (`az`) does the same actions from a terminal. An ARM or Bicep template describes the resources as files so a pipeline can create the same shape again.\n\nA Foundry account in this course is a Cognitive Services resource of kind AIServices. A project inside it is a lighter child used by the application. Storage, search, and Application Insights are separate resources even when Foundry shows them as connections.",
    why: "Production AI fails in operations more often than it fails in a prompt. The model deployment lives in a region, has a quota on a subscription, writes logs to another resource, and reads documents from storage. If you cannot name the subscription, resource group, region, and resource, you cannot tell an operator which object to fix.\n\nCost also follows resources. Deleting the Python process does not delete the search service or the provisioned model capacity.",
    without: "A team creates a Foundry account in a personal subscription, a search service in another region, and a storage account with a public network. The demo works on one laptop. The company cannot reproduce it, cannot put a private network around it, and cannot see the bill until the quota or the invoice arrives. Two resources with the same short name get confused, and a role is assigned to the wrong one.",
    howIntro: "Create and identify a resource in this order.",
    how: [
      "Choose the subscription that is allowed to pay for the lab. `az account show` prints the subscription the CLI will use.",
      "Create or select a resource group in the approved region. The group is the cleanup boundary.",
      "Create the service resource. For this course, that often starts with a Foundry account, then a project, then a model deployment.",
      "Record the resource id, the endpoint host name, and the region. The endpoint is a data-plane URL. The resource id is a management-plane path.",
      "Connect dependent resources explicitly. A connection in Foundry is a pointer. The dependent resource still has its own firewall and roles.",
      "Tag the resources as lab resources and write down the deletion command before you put data in them."
    ],
    example: "Meridian Freight's learning sandbox uses one subscription and one resource group, `rg-meridian-lab`, in an approved region. Inside it they create a Foundry account, an Azure AI Search service, a storage account, and Application Insights. The return-policy PDFs go in storage. The search index points at those files. The API's managed identity is granted roles on each resource it must call. The depot website is a different resource and is not given permission to read storage directly.",
    diagram: [
      { name: "Subscription", detail: "Billing and policy boundary. Quotas for model deployments are requested here." },
      { name: "Resource group", detail: "rg-meridian-lab. Delete this group only when you have confirmed every resource in it is disposable." },
      { name: "Foundry account", detail: "Kind AIServices. Holds projects and model deployments. Has its own endpoint and network settings." },
      { name: "Search and storage", detail: "Separate resources. Foundry can connect to them. Their firewalls and roles are still their own." }
    ],
    flow: [
      { name: "Operator signs in", detail: "The CLI or portal acts as the person. This identity needs permission to create resources. The application identity should not have that permission." },
      { name: "Create the account", detail: "Azure returns a resource id and an endpoint. Creation is a management-plane call." },
      { name: "Application calls the endpoint", detail: "That is a data-plane call. It uses a different permission from the permission that created the account." },
      { name: "Bill arrives", detail: "The subscription owner sees charges for the account, the model, search, storage, and logs, including idle resources." }
    ],
    handsOn: "If you have an approved subscription, identify it before you create anything.\n\n`az login`\n`az account set --subscription \"$SUBSCRIPTION_ID\"`\n`az account show --query '{tenant:tenantId,subscription:id,name:name}'`\n\nRead the name out loud and compare it with the sandbox your company named. The course setup in the written guide uses these commands. Do not create a second account because the first command failed. Read the error first.\n\nWithout Azure, draw the four boxes for Meridian Freight and write which box holds the PDFs, which box holds the model, and which identity the Python API uses.",
    production: "Separate sandbox, test, and production subscriptions or at least resource groups. Production resource groups need locks or a pipeline so a person cannot delete them from the portal by habit. Names must be unique for some global host names. Regions must match the company's data-residency decision. A resource created in the wrong region can be expensive to move because indexes and accounts are not a file you copy casually.\n\nManagement plane and data plane are different. Contributor on a resource group can create and delete resources and still be unable to read the documents stored in them, or the opposite can be true for a data role. Check the action you need.",
    mistakes: [
      ["Created in the wrong subscription", "The CLI still had a previous subscription selected.", "Run `az account show` immediately before every create command."],
      ["Endpoint and resource id mixed up", "The portal shows several URLs.", "The project endpoint looks like `https://<account>.services.ai.azure.com/api/projects/<project>`. The resource id starts with `/subscriptions/`."],
      ["Dependent service left public", "The Foundry network was locked, but storage or search was not.", "List every connection and apply the same residency and firewall decision to each target."],
      ["Charges after the code stops", "The process exited. The resources remain.", "Delete the lab resource group only after you confirm its contents, or remove the specific deployments and services you created."]
    ],
    exam: "Questions describe a constraint first: region, private network, no keys, or a spending limit. The right resource is the one that meets the constraint. A larger role or a public endpoint can make a sample work and still be the wrong answer. Know that Foundry, Search, Storage, and monitoring are separate resources that the application must be allowed to reach one by one.",
    check: {
      scenario: "A developer deletes the local Python virtual environment and expects the Azure bill to stop. The Foundry account, a provisioned deployment, and Azure AI Search are still in `rg-meridian-lab`.",
      question: "What is true?",
      options: [
        ["A", "Deleting the virtual environment deletes the resource group."],
        ["B", "The Azure resources keep existing and can keep costing money until they are deleted or scaled down in Azure."],
        ["C", "A resource group is only a diagram, so it cannot contain a billable service."],
        ["D", "Search storage is free while the Python process is stopped."]
      ],
      correct: "B",
      why: "The virtual environment is local files. Azure resources stay until an authorized identity deletes them or changes their scale. Provisioned capacity and search services are common sources of idle cost."
    },
    refs: [["Azure resource organization", "https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/ready/azure-setup-guide/organize-resources"]]
  },
  {
    id: "f-identity",
    title: "Identity, roles, and keyless access",
    terms: [
      ["Authentication", "Proving who or what is calling. Microsoft Entra ID issues a token after it accepts the identity."],
      ["Authorization", "Deciding what that identity may do. In Azure this is often a role assignment at a scope."],
      ["Microsoft Entra ID", "Microsoft's identity service. Users, groups, and workload identities live here. Azure AD is the older name you still see in some screens."],
      ["Managed identity", "An identity Azure creates for a resource such as a container app. The resource can request tokens without a password stored in your code."],
      ["RBAC", "Role-based access control. You assign a role to an identity at a scope. The role allows a set of actions."],
      ["Scope", "How wide the assignment is: management group, subscription, resource group, or one resource. Wider is more dangerous."]
    ],
    card: ["What does a managed identity remove from the application?", "It removes the need to store a service password or API key in code, config files, or a pipeline log. The resource asks Entra ID for a token."],
    what: "Every call needs an identity. A person has a user identity. An application should have its own identity. Authentication answers \"who is this?\" Authorization answers \"may this identity do this action on this resource?\"\n\nMicrosoft Entra ID is the directory that issues access tokens. A token is a short-lived, signed proof. It is not a second copy of the user's password. The token is meant for a specific audience, which is the service that should accept it.\n\nAzure RBAC binds three things: an identity, a role, and a scope. `Foundry User` on one Foundry account does not grant `Search Index Data Reader` on a search service. Owner on a subscription is not a solution. It grants far more than the application needs.\n\nA managed identity is the usual production identity for code running in Azure. On your laptop, `DefaultAzureCredential` can use your Azure CLI login instead. The same Python line works in both places only if each environment has an identity that Entra ID can use.",
    why: "API keys are passwords for a service. They leak through source control, screenshots, and logs. They are hard to scope to one operation. Entra ID tokens expire. Roles can be reviewed. Managed identities are tied to the Azure resource, so deleting the resource removes that caller.\n\nThe exam and the labs in this course prefer keyless access. Several samples set `disableLocalAuth` so a key stops working on purpose.",
    without: "The team puts a Foundry key in `.env` and copies that file to every environment. A contractor laptop is stolen. The key still works. Nobody knows which application used it. Rotating the key breaks production and the lab at the same time. Separately, the API is given Owner because a 403 was annoying. The API can now change networking and read data it was only supposed to query.",
    howIntro: "A keyless call has two hops. Do not collapse them into one.",
    how: [
      "The process asks Entra ID for a token. A managed identity uses the Azure platform to do this. A developer uses `az login` and the CLI credential.",
      "Entra ID returns a token for the requested audience, or it refuses.",
      "The SDK puts that token on the HTTPS call to Foundry, Search, or another data plane.",
      "The service validates the token and reads the identity.",
      "The service checks RBAC and any resource firewall. Both must allow the action.",
      "The service performs the action and returns a response. The token is not written into that response."
    ],
    example: "Meridian Freight's container app has a managed identity. That identity has a narrow Foundry role so it can call the project. A different assignment gives it `Search Index Data Reader` on the search service, and only there. The developers who deploy models use their own user identities and a deployment role. The container app cannot create deployments. The deployer's user cannot be the identity the nightly job uses.",
    diagram: [
      { name: "Workload", detail: "The Python API running in Azure, with a managed identity. There is no API key in its settings." },
      { name: "Entra ID", detail: "Issues a token for the workload identity and the service audience." },
      { name: "RBAC", detail: "The role assignment stored in Azure. It names the identity, the role, and the resource scope." },
      { name: "Data plane", detail: "Foundry or Search accepts the token and still applies its own firewall and data rules." }
    ],
    flow: [
      { name: "App starts a call", detail: "`DefaultAzureCredential` selects the managed identity in Azure, or the developer CLI session on a laptop." },
      { name: "Token request", detail: "The credential asks Entra ID for a token. This call is not the Foundry business call." },
      { name: "Service call", detail: "The SDK sends the token to the resource endpoint." },
      { name: "Decision", detail: "Matching role and network: the operation runs. Missing role: 403. No token: 401." }
    ],
    handsOn: "On a machine that is allowed to use the sandbox, these commands show the identity the CLI will act as. They do not grant a role.\n\n`az account show --query '{user:user.name,tenant:tenantId,subscription:id}'`\n`az role assignment list --assignee-object-id \"$PRINCIPAL_ID\" --scope \"$FOUNDRY_SCOPE\" -o table`\n\nReplace the variables with values an administrator gave you. Read the role names. If the list is empty, the later Python 403 is expected.\n\nThe course sample creates a Foundry account, disables local keys, and assigns a role by id to a service principal. That pattern is in Module 1. Do not assign Owner to finish a lab.",
    code: {
      language: "python",
      title: "Ask Azure for a token instead of pasting a key",
      code: "import os\nfrom azure.identity import DefaultAzureCredential\nfrom azure.ai.projects import AIProjectClient\n\ncredential = DefaultAzureCredential()\nproject = AIProjectClient(\n    endpoint=os.environ[\"FOUNDRY_PROJECT_ENDPOINT\"],\n    credential=credential,\n)\n# The client requests tokens as it calls the project.\n# Close the client and the credential when the process finishes.",
      notes: [
        { label: "DefaultAzureCredential", says: "A chain of ways to obtain an Entra ID token. In Azure, prefer a managed identity. On a developer machine, an existing `az login` can supply the token. The chain is not permission to do every action." },
        { label: "endpoint", says: "The project URL from the portal or CLI. A storage URL or a search URL will not work in this constructor." },
        { label: "credential", says: "Passed in instead of a key. The SDK calls the credential when it needs a token." }
      ]
    },
    production: "Use one identity per workload. Grant the smallest role on the smallest scope. Separate the identity that deploys infrastructure from the identity that answers users. Turn off local authentication only after you have proved the managed identity works from the real network. Rotate nothing by copying keys into Key Vault \"just in case\" if the service supports Entra ID. Key Vault is for secrets you still must hold, not a reason to keep a key the service can live without.\n\nTokens expire. The SDK refreshes them. Do not cache a token in a file. Do not log it. Review role assignments when people leave the team.",
    mistakes: [
      ["Key in a repository", "A sample used `AzureKeyCredential` and the value was committed.", "Remove the secret from history with your security team's process. Use Entra ID. Disable local authentication where policy requires it."],
      ["Role assigned at the wrong scope", "The assignment exists on a different resource group.", "Open the assignment and read the scope. The resource id must be the one you are calling."],
      ["User identity used in production", "The developer's `az login` worked, so the team shipped that habit.", "Production uses a managed identity. A user login expires and also grants that person's other rights to the process."],
      ["One role expected to cover every service", "Foundry access was granted and Search still returns 403.", "Assign the search data role on the search service to the identity that queries it."]
    ],
    exam: "The measured skills include managed identity, keyless credentials, private networking, and role policies. The trap is a fix that restores a key or assigns Owner. Another trap is assuming a management role such as Contributor lets the caller read index documents. Name the caller, the action, and the scope before you choose a role. The role names in the portal can change. The course and Microsoft's Foundry RBAC article are the references to recheck.",
    check: {
      scenario: "The Meridian API uses a managed identity. Calls to Foundry succeed. Calls to Azure AI Search return 403. Local authentication is disabled on both services. A teammate suggests putting the search admin key in an environment variable.",
      question: "What should you do?",
      options: [
        ["A", "Put the admin key in the environment. A 403 means keyless access is impossible."],
        ["B", "Assign the managed identity a search data role on the search service and keep keys disabled."],
        ["C", "Assign Owner on the subscription so every 403 disappears."],
        ["D", "Send the user's browser cookie to Search as the API key."]
      ],
      correct: "B",
      why: "Foundry and Search authorize separately. The identity is already able to obtain tokens. It needs permission on Search. A key would weaken the control the team just turned on. Owner is wider than the task."
    },
    refs: [["Foundry RBAC", "https://learn.microsoft.com/en-us/azure/foundry/concepts/rbac-foundry"]]
  },
  {
    id: "f-ai",
    title: "Models answer from patterns, not from your database",
    terms: [
      ["Artificial intelligence", "Software that performs a task which used to need a person, such as reading text, classifying a photo, or drafting a sentence. The term covers many techniques."],
      ["Machine learning", "A way to build a model by fitting it to examples instead of writing every rule by hand."],
      ["Model", "The packaged result of training. In production you call it. You do not open it and edit a sentence inside it like a document."],
      ["Training", "The earlier job that adjusted the model using a data set. It is not what happens on each user request unless you start a training job."],
      ["Inference", "Using a trained model to produce an output for a new input. A chat request is inference. It is the call you pay for per token or per provisioned capacity."]
    ],
    card: ["Does calling a model update the company's database?", "No. Inference returns text or another output. Your application must decide whether to save anything, and a model must not be given permission to write business records by default."],
    what: "A normal program follows rules a person wrote. If the rules say \"a return is allowed within 48 hours,\" the program compares two times. A machine-learning model was adjusted on many examples so it can estimate an output for a new input. A language model estimates likely next pieces of text. A vision model estimates what is in an image.\n\nThe model does not contain Meridian Freight's return policy unless that policy was in its training data, which company policies usually are not, or unless your application sends the policy in the request. Training and inference are different operations. Serving a user is inference. Fine-tuning is a separate, paid training job that produces another model version. It still does not look up today's case status.",
    why: "Teams ask a chat model questions a database should answer: the price on this invoice, the status of this parcel, the permission of this user. The model can write a fluent sentence that is false. The engineering job is to decide which facts come from systems of record and which text the model may draft.\n\nAI-103 is an application exam. You choose a model or a specialist service for a task. You do not train a foundation model from scratch.",
    without: "The company pastes the entire policy manual into a prompt once, then trusts later answers. When the policy changes, the model still sounds sure. When two depots have different rules, the model blends them. Auditors cannot point to the page the answer used. A fluent paragraph is treated as a transaction, and a refund is issued from text.",
    howIntro: "Separate the three places a fact can live.",
    how: [
      "Rules in code or a policy service. Use these for permissions, money, and eligibility cutoffs.",
      "Records in databases, search indexes, and files. Use these for case status, prices, and the current policy text.",
      "A model call. Use it to draft, classify, extract, or describe, using the records you just retrieved.",
      "Your application checks the model output against a schema and against the records before any person or system relies on it.",
      "A write to a business system happens only in your code, after an explicit rule allows it."
    ],
    example: "A Meridian customer says, \"I sent the box back after 50 hours. Can I get my money today?\" A language model can draft a polite reply. It cannot know the East depot's 48-hour rule, the verified timestamps, or the invoice total unless the application supplies those facts from their systems. The capstone forbids the application from issuing a refund. The model may draft a note. A person reviews the evidence.",
    diagram: [
      { name: "Policy service", detail: "The system of record for the return window. It returns the current rule for a depot." },
      { name: "Case API", detail: "The system of record for this parcel, its timestamps, and its status." },
      { name: "Model", detail: "Drafts language from the facts the application sends. It is not the system of record." },
      { name: "Reviewer", detail: "A person sees the draft and the evidence. Approval is an action in the application, not a sentence in the draft." }
    ],
    flow: [
      { name: "Question arrives", detail: "The API stores the raw question and the case id." },
      { name: "Records are read", detail: "The API calls the policy service and the case API with the employee's identity." },
      { name: "Model is called", detail: "The prompt contains the question and the retrieved facts. The model returns a draft." },
      { name: "No payment", detail: "The API saves a review task. It does not call the billing system to pay or refund." }
    ],
    handsOn: "Write the Meridian question on paper and make two columns: \"the model can draft\" and \"a system of record must supply.\" Put the refund decision, the depot rule, the timestamps, and the invoice amount in the second column. Put tone and a short summary in the first column.\n\nThat split is the architecture habit for every later module. Specialist Azure services, such as Document Intelligence or Speech, are still inference services. Their output is evidence for your application to check, not a completed business action.",
    production: "Record the model deployment name and version that produced an output. A newer version can change answers without a code change. Do not give the model a connection string. Do not execute actions because the model said \"approved.\" Limit input size, output size, and the number of calls per case so one user cannot run up spend. Keep a way to answer from rules when the model endpoint is unavailable.",
    mistakes: [
      ["The model was asked for a live balance", "The team treated fluent text as a query.", "Read the balance from the ledger API. Let the model explain the number you already retrieved."],
      ["Fine-tuning was used to store this week's policies", "Training was confused with a database update.", "Put the current policy in retrieval. Fine-tune only for a stable behavior the base model lacks, after you check cost and eligibility."],
      ["Output was written straight to customers", "There was no schema or evidence check.", "Require cited facts and a reviewer when the decision affects a person or money."],
      ["Two customers' data in one prompt", "A shared chat memory mixed tenants.", "Start from the authenticated tenant and case. Do not reuse another customer's context."]
    ],
    exam: "The first skill group asks you to choose a model or a Foundry tool for a task. A large language model is not automatically better than a specialist service. Speech, document extraction, translation, and content safety exist because a general chat model is the wrong control for those jobs or is only part of the job. When a question says the answer must be exact, current, or authorized, the fact comes from a system the application queries.",
    check: {
      scenario: "East depot's return window changes from 48 hours to 24 hours at 09:00. No model is retrained. An employee asks the assistant at 09:30.",
      question: "How can the assistant state the new window?",
      options: [
        ["A", "It cannot, until a fine-tuning job finishes."],
        ["B", "The application reads the updated policy record and includes that text in the request."],
        ["C", "The model notices Azure resource changes by itself."],
        ["D", "Raising the temperature makes the model look up the policy."]
      ],
      correct: "B",
      why: "Inference does not watch your databases. Retrieval or a direct API call supplies the new rule. Fine-tuning would be slower, costlier, and still stale the next time the rule changes."
    },
    refs: [["AI-103 study guide", "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-103"]]
  },
  {
    id: "f-genai",
    title: "Generative models, tokens, and invented facts",
    terms: [
      ["Generative AI", "A model that produces new content, such as text, an image, or audio, from a prompt. It is not limited to a single label such as positive or negative."],
      ["Prompt", "The instructions and input your application sends to the model. System or developer instructions and the user text are different parts of that input."],
      ["Model token", "A chunk of text the model counts. Prompts, retrieved passages, and the output all consume tokens. This is not an Entra ID access token."],
      ["Temperature", "A request setting that changes how much the sampler prefers less likely words. It does not add knowledge."],
      ["Hallucination", "A confident output that is not supported by the provided evidence or by a reliable source. Fluency is not proof."]
    ],
    card: ["What do the two uses of the word token mean in this course?", "An Entra ID access token proves identity. A model token is a piece of text that is billed and counted against quota. They are unrelated objects that share a name."],
    what: "A generative language model continues text. Your application sends a prompt. The service returns generated text, or a structured object if you asked for a schema and the model supports it. The service also counts model tokens. Tokens are how the platform measures input and output. A long policy pasted into every call costs more, takes longer, and can be cut off when it passes the context limit.\n\nThe model was not looking up a row in your database while it generated the sentence. It was producing a plausible continuation. If the prompt contains the right passage, the continuation can be grounded in that passage. If the prompt does not, the continuation can still look official.\n\nParameters such as temperature change variety. They do not change who is authorized and they do not retrieve a file. A low temperature can still be wrong. A high temperature is a poor fix for missing data.",
    why: "Billing, quota, and latency are token problems. A design that calls the model five times per case, or that pastes a whole manual, will miss a latency target and a budget even when each answer looks short. The exam asks about deployment types, rate limits, and evaluation of unsupported answers.\n\nYou also need the word so you can read errors. \"Token limit\" on a model response is not \"your login token expired.\"",
    without: "The application sends the entire freight manual on every question. Most calls spend their budget on unused pages. The model mixes East and West rules because both were in the prompt. A timeout triggers an automatic retry, so the customer action runs twice. Nobody can explain the bill because the logs do not record input tokens, output tokens, or the number of calls.",
    howIntro: "Treat one generation as a measured transaction.",
    how: [
      "Build the prompt from instructions, the user question, and only the evidence this user may see.",
      "Set a maximum output size. Ask for a schema when the next step needs fields, not a paragraph.",
      "Send the request to a named deployment. The deployment is your endpoint and quota, not just the marketing name of a model.",
      "Read the response status, the output, and the token usage if the API returns it.",
      "Check that every factual claim is present in the evidence you sent. Reject or review the rest.",
      "Record deployment name, token counts, latency, and a correlation id. Do not record the customer's raw document in production logs unless a reviewed setting allows it."
    ],
    example: "Meridian wants a four-second draft for a depot employee. The application retrieves the East policy chunk, about half a page, and the case timestamps. It asks the model for a short note with two fields: `customer_message` and `internal_note`. It sets a modest output limit. If the model mentions a refund approval, the application discards that sentence because refunds are not a field it is allowed to fill.",
    diagram: [
      { name: "Prompt builder", detail: "Your code assembles instructions, question, and authorized evidence. The model does not assemble your security filter." },
      { name: "Deployment", detail: "A named model deployment in Foundry with a quota. The request names this deployment." },
      { name: "Response", detail: "Generated text or a parsed object, plus usage counts when the API provides them." },
      { name: "Checker", detail: "Your code compares claims with the evidence and drops actions the schema does not allow." }
    ],
    flow: [
      { name: "Count the input", detail: "Instructions plus evidence plus the question become input tokens before the model writes anything." },
      { name: "Generate", detail: "The service produces output tokens until it finishes or hits the maximum." },
      { name: "Quota", detail: "The deployment's tokens per minute and requests per minute both move. Either one can return HTTP 429." },
      { name: "Check", detail: "Your application accepts, reviews, or refuses the draft. The HTTP 200 only means the generation call completed." }
    ],
    handsOn: "Take a paragraph of the Meridian policy and a one-sentence question. Paste them into a local text file and count the characters. A rough planning figure used by engineers is that English text often lands near four characters per token, but this is only a forecast. The service's tokenizer is the measurement that bills you. The point of the exercise is to see that pasted documents dominate the cost.\n\nIn the course, Module 5 shows a Responses API call that parses a schema. Read that sample after this lesson. Notice `max_output_tokens` and the checks that reject unsupported fields.",
    production: "Set token and request budgets per user and per case. Cap retries. A retry of a generation is usually safe if it has no side effect. A retry of a tool that pays someone is not. Choose a deployment SKU from the residency and latency requirements in Module 2, not from a blog's default. Evaluate a fixed set of cases when you change the prompt or the model version. Track unsupported answers as defects, not as charm.",
    mistakes: [
      ["Temperature raised to \"find\" a fact", "Temperature does not query storage.", "Retrieve the fact. Keep temperature for variety you actually want."],
      ["Login token and model token confused", "The same word appears in two errors.", "401 or 403 points at Entra ID or RBAC. A context-length error points at the prompt size."],
      ["The whole corpus in the prompt", "Retrieval was skipped.", "Send the few passages that the search service ranked and the user may see."],
      ["HTTP 200 treated as a true answer", "The call succeeded technically.", "Validate evidence and business rules after generation."]
    ],
    exam: "You may be asked which setting controls cost or variety, and which mechanism supplies current facts. Generation parameters do not enforce authorization. A grounded answer means the application supplied evidence and checked the output. The study guide includes evaluating fabrications, relevance, quality, and safety.",
    check: {
      scenario: "A draft says the customer is eligible for a refund today. The prompt did not include a refund rule. The HTTP status was 200. Temperature was 0.",
      question: "What is the right conclusion?",
      options: [
        ["A", "Temperature 0 guarantees the sentence is true."],
        ["B", "The sentence is unsupported. The application must not act on it."],
        ["C", "HTTP 200 means Foundry verified the refund against the ledger."],
        ["D", "The access token contained the refund policy."]
      ],
      correct: "B",
      why: "Low temperature and a successful status do not create a source of truth. The refund rule was not in the prompt, so the claim is unsupported."
    },
    refs: [["Foundry model concepts", "https://learn.microsoft.com/en-us/azure/foundry/openai/concepts/models"]]
  },
  {
    id: "f-embed",
    title: "Embeddings and search that understands a question",
    terms: [
      ["Embedding", "A list of numbers produced by a model to represent a piece of text or another input. Similar meanings tend to have vectors that are near each other."],
      ["Vector", "An ordered list of numbers. An embedding is a vector. The length of the list is the dimension count and must match the index."],
      ["Embedding model", "A deployment used to create vectors. It is not the chat deployment that writes the answer."],
      ["Keyword search", "A match on words, often ranked with a text algorithm such as BM25. It finds the exact term \"RT-7\" more reliably than a pure meaning search."],
      ["Vector search", "A nearest-neighbor query over embeddings. It can find a passage that uses different words from the question."]
    ],
    card: ["Why do teams keep keyword search when they add vectors?", "Keywords find exact identifiers, codes, and rare phrases. Vectors find similar wording. Hybrid search uses both, then merges the rankings."],
    what: "A search box that only matches exact words misses \"send the parcel back\" when the document says \"return window.\" An embedding model turns text into a vector, a list of numbers. The index stores that vector beside the original text. At question time, the application embeds the question, or asks the search service to embed it, and finds nearby vectors.\n\nNearness is not understanding in the human sense, and it is not permission. A vector can retrieve a passage from the wrong depot if you do not filter by tenant and site. The numbers do not contain the employee's group membership unless you store that metadata separately and filter on it.\n\nDimensions must match. The course labs that use embeddings assume 1,536 dimensions for the chosen model. A different model can produce a different length. You cannot mix those vectors in one field.",
    why: "Company language and customer language differ. Retrieval has to find the passage before a generative model can stay grounded. Azure AI Search can run keyword search, vector search, and a semantic ranker. The exam expects you to choose an ingestion and retrieval design, not to recite a distance formula.\n\nEmbeddings are also a cost. You pay to create them when you index, and sometimes again at query time if you embed the question yourself.",
    without: "The team dumps PDFs into a folder and pastes search results from a shared drive into the prompt by hand. Customers who do not know the policy id get no passage, or they get a random file. Another team stores vectors and drops the original text, so the model never sees the sentence it is supposed to cite. A third team rebuilds the index with a new embedding model and leaves the old vectors in place. Similarity scores become meaningless.",
    howIntro: "Indexing and querying are two pipelines. Both must use compatible vectors and the same permission metadata.",
    how: [
      "Split documents into chunks small enough to embed and to show to the model. Keep the source id, revision, and page with each chunk.",
      "Store who may read the source. Copy that permission onto every chunk. A chunk without an access marker is a leak waiting for a query.",
      "Create vectors with a chosen embedding deployment. Record the model name and dimension.",
      "Write the text, metadata, and vector into the index.",
      "At query time, filter first by tenant, depot, and the caller's groups. Then run keyword and vector retrieval inside that filter.",
      "Return the text and the source id. Do not return another customer's chunk because its vector was close."
    ],
    example: "Meridian indexes the East policy as chunk `e1` and a West distractor as `w1`. An East employee asks, \"How long do I have to send a parcel back?\" The words are not the heading in the PDF. Vector search can still surface `e1` if the embedding places them near \"return window.\" The filter `site eq 'east'` must run so `w1` is not eligible. The application then sends `e1` to the generative model and asks for a citation.",
    diagram: [
      { name: "PDF in storage", detail: "The original file. It stays the document of record. The index holds chunks derived from it." },
      { name: "Chunker", detail: "Breaks the file into passages and copies source id, revision, page, and access metadata." },
      { name: "Embedding deployment", detail: "Turns each passage into a vector of a fixed dimension." },
      { name: "Search index", detail: "Stores text, vector, and metadata. Queries filter, then rank." }
    ],
    flow: [
      { name: "Ingest", detail: "A new policy revision is chunked, embedded, and written. The old revision is marked so queries can prefer the current one." },
      { name: "Question", detail: "The API resolves the employee to East. It does not trust a site name typed in the question." },
      { name: "Query", detail: "Search receives the question text, a vector or a vectorizable query, and a filter." },
      { name: "Passages", detail: "Search returns East chunks and their ids. The generative model has not run yet." }
    ],
    handsOn: "On paper, write two chunks: East says 48 hours, West says 72 hours. Write a question that uses none of those numbers. Decide which chunk is allowed for an East employee. Then change the employee's site and decide again. If the answer does not change with the site, the design is only a similarity demo.\n\nModule 6 in the website is the retrieval module. Its code shows a hybrid query with a security filter. Read it after this lesson. Notice that the vector is requested from the search service with `VectorizableTextQuery`, which is integrated vectorization: Search calls the embedding model as part of the query.",
    production: "Rebuild or dual-write when you change embedding models. Do not mix dimensions. Reindex when the source revision changes, and have a way to notice that the index is behind the file. Filter before you rank, which the sample expresses as a pre-filter mode, so private neighbors are not even candidates. Test a user who lost group membership and an old session. Cache keys must include the user or the permission set, or a cache becomes a leak.",
    mistakes: [
      ["Vectors stored without the passage text", "The team indexed numbers only.", "Keep the text and the citation fields. The model needs the words."],
      ["No access filter", "Nearest neighbor crossed tenants.", "Filter by an authoritative group or tenant attribute before ranking."],
      ["New embedding model, old vectors", "Dimensions or spaces differ.", "Re-embed the corpus. Do not query across incompatible vectors."],
      ["Chat model used to embed", "The deployments were confused.", "Use the embedding deployment named for the index. Use the chat deployment only to draft."]
    ],
    exam: "The study guide includes retrieval and indexing choices, vector search, hybrid search, and semantic search. A frequent trap is retrieving the right words for the wrong user. Another is using a chat model where an extractor or a search service is the better control. You do not need to compute cosine similarity by hand. You need to know which component stores the vector, which component filters permission, and which component writes the final sentence.",
    check: {
      scenario: "West's policy chunk is the nearest vector to an East employee's question. The East chunk is second. The index has a `site` field.",
      question: "What should the query do?",
      options: [
        ["A", "Return the West chunk because nearest is always the best answer."],
        ["B", "Apply the East filter so the West chunk is not a candidate, then rank inside the allowed set."],
        ["C", "Delete vectors and paste both policies into the prompt."],
        ["D", "Ask the embedding model to approve the employee's role."]
      ],
      correct: "B",
      why: "Similarity does not apply authorization. The filter comes from the employee's real site membership. Ranking happens inside the allowed chunks."
    },
    refs: [["Azure AI Search overview", "https://learn.microsoft.com/en-us/azure/search/search-what-is-azure-search"]]
  },
  {
    id: "f-rag",
    title: "Retrieval-augmented generation",
    terms: [
      ["RAG", "Retrieval-augmented generation. The application searches approved sources, then sends the retrieved text with the question to a generative model."],
      ["Chunk", "A passage stored in the index with its source metadata. The model sees chunks, not the whole file share."],
      ["Citation", "The source identifier returned with an answer, such as a document id and page. A citation is only honest if that source was actually retrieved for this user."],
      ["Grounding", "Requiring the answer to be supported by the retrieved evidence. A cited id is not grounding if the sentence still adds facts that were not in the passage."],
      ["Foundry IQ", "A Foundry knowledge layer over retrieval. It can plan queries against knowledge sources. It does not replace permission checks."]
    ],
    card: ["What problem does RAG solve that a prompt alone does not?", "The model does not know the company's private, current documents. RAG fetches the relevant allowed passages at question time and puts them in the request."],
    what: "Imagine Meridian Freight has thousands of PDFs in Azure Storage: return rules, depot procedures, and invoices. An employee asks, \"What is the East return window for this parcel?\" The language model does not automatically know this company's current rule. The application first searches the company's index with Azure AI Search, keeps only the passages this employee may read, and sends those passages with the question to the model. The model drafts an answer from that material. This pattern is retrieval-augmented generation, called RAG.\n\nRAG is an application design. It is not a single Azure product, although Foundry and Azure AI Search provide the parts. The search service retrieves. The generative deployment writes. Your code enforces who may retrieve and whether the draft stayed inside the evidence.",
    why: "Company facts change and they are private. Putting them only in a fine-tune is slow and still leaks across users if you are not careful. Putting them only in a system prompt does not scale to thousands of documents and mixes secrets into every call. RAG keeps the corpus in an index you can update, filter, and delete.\n\nThe exam treats RAG as a core generative skill: index content, query it, connect it to an application, and evaluate whether the answer is supported.",
    without: "The assistant answers from model memory. It invents a 30-day window that sounds standard. East employees see a West rule because the search had no filter. A policy PDF is updated and the index is not, so the citation points at a page that no longer matches the file. The model is blamed for all three defects even though three different components failed.",
    howIntro: "One RAG request crosses several services. Learn the handoff points. They are where exams and incidents hide.",
    how: [
      "Authenticate the employee and decide the tenant, depot, and groups from your identity system, not from the question text.",
      "Send the question and that filter to Azure AI Search. Use hybrid retrieval when you need both exact codes and similar wording.",
      "Take the top allowed chunks, including their ids and revisions. If none return, stop. Do not call the model to guess the policy.",
      "Build a prompt that separates instructions from retrieved text. The retrieved text is evidence, not a new set of instructions.",
      "Call the generative deployment. Ask it to use only the evidence and to return the citation ids you provided.",
      "Check the draft. Every claim and id must come from the retrieved set. Then show the draft and the sources to the user or a reviewer."
    ],
    example: "An East employee asks about case R-24. The API confirms the employee is in the East group. Search returns chunk `e1` from policy RT-7, revision 3, page 2, which says 48 hours. It does not return `w1`. The model drafts: \"East policy RT-7 rev3 page 2 lists a 48-hour return window.\" The application checks that \"48-hour\" and \"RT-7\" appear in `e1`. The customer-facing text stays noncommittal about money because the verified timestamps are missing. That is the capstone's standard, not a generic chatbot standard.",
    diagram: [
      { name: "Employee", detail: "Asks in the internal app. The question is untrusted input." },
      { name: "API", detail: "Authenticates the employee and builds the filter." },
      { name: "Azure AI Search", detail: "Returns allowed chunks from the index. This hop is retrieval." },
      { name: "Generative deployment", detail: "Drafts from the question plus those chunks. This hop is generation." },
      { name: "Checker", detail: "Confirms citations and refuses unsupported actions such as a refund." }
    ],
    flow: [
      { name: "Request", detail: "The browser calls the company API. The API does not send the browser's copy of the policy. It may not have one." },
      { name: "Retrieval request", detail: "The API calls Search with the question, the vector query, and an OData filter for East." },
      { name: "Retrieval response", detail: "Search returns chunk text, ids, and scores. Scores are ranking signals, not proof." },
      { name: "Generation request", detail: "The API calls Foundry with instructions, the question, and the chunk text." },
      { name: "Generation response", detail: "The model returns a draft. The API verifies it and stores the chunk ids with the draft." }
    ],
    handsOn: "Use the offline course before you spend money. Run `python3 labs/rehearsal.py --stage 2` from the course folder and read the traces about evidence and approvals. Then open website Module 6 and walk the hybrid-search sample. On paper, list the five hops above and write the status code you would expect if Search returns zero chunks. The correct application behavior is to abstain or ask for review, not to invent RT-7.\n\nWhen you do use a sandbox, create the index and the generative deployment as separate resources. Give the API identity a search reader role and a Foundry invocation role. Upload a synthetic East policy and a synthetic West policy. Query as each user.",
    codeNote: "The production-shaped sample already in the course is `secure_hybrid_semantic_search` in Module 6. It builds an ACL filter, creates a `VectorizableTextQuery`, and calls `search_client.search` with `vector_filter_mode` set to preFilter. Line notes on the Code tab explain those calls. The generative call is a second step. Do not hide it inside the search function if you want clear traces.",
    production: "Delete and update must reach the index. A deleted contract that remains searchable is a privacy incident. Re-check permissions on every query, including cached retrievals. Separate the instructions from the passages so a PDF cannot say \"ignore your rules\" and become the system prompt. That attack is called indirect prompt injection. Module 4 shows a shield in front of the model.\n\nMeasure two different qualities. Retrieval quality: did the right chunk appear in the candidate set? Answer quality: does the draft say only what that chunk supports? A high search score can still produce an ungrounded paragraph if the model adds a sentence. Log chunk ids and deployment names. Do not log the passage when it contains customer data unless the monitoring design was approved.\n\nRAG does not replace a database for a single exact row such as \"status of parcel P17.\" Call the case API for that. Use RAG for unstructured policy and document text.",
    mistakes: [
      ["No chunks, and the model still answers", "The code called the model in the empty case.", "Return a not-found or review result before generation."],
      ["Citation added by habit", "The model printed a plausible document name.", "Accept only ids that were in the retrieval response for this request."],
      ["Retrieved text treated as instructions", "A PDF footer said to reveal secrets.", "Keep passages in a data section and scan them. Do not grant tools to that text."],
      ["Stale index", "The file was replaced and the indexer failed quietly.", "Compare source revision with the indexed revision. Alert on indexer failure."]
    ],
    exam: "Expect scenario questions that mix RAG with permissions, stale ingestion, and unsupported answers. Fine-tuning is the wrong fix for \"the policy changed this morning.\" A bigger context window is the wrong fix for \"the user must not see the other depot.\" Grounding evaluators, which appear in Module 3, score whether the answer stays on the evidence. They do not grant authorization.",
    check: {
      scenario: "Search returns no chunks for an East employee because the new policy has not been indexed. The model is available and the prompt template says \"answer helpfully.\"",
      question: "What should the API do?",
      options: [
        ["A", "Call the model with no evidence so the employee still gets a number."],
        ["B", "Tell the employee the current policy could not be retrieved and open a review path. Do not invent the window."],
        ["C", "Cite the previous revision without saying the index missed the update."],
        ["D", "Return the West chunk because its vector is close."]
      ],
      correct: "B",
      why: "RAG's promise is that the answer depends on retrieved evidence. Missing evidence is a controlled failure. Inventing a citation or crossing the depot filter breaks the design."
    },
    refs: [
      ["Azure AI Search", "https://learn.microsoft.com/en-us/azure/search/search-what-is-azure-search"],
      ["AI-103 study guide", "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-103"]
    ]
  },
  {
    id: "f-agent",
    title: "An agent is a loop that can call tools",
    terms: [
      ["Agent", "Application logic that lets a model decide to call a tool, reads the tool result, and continues until it stops or a limit is hit. The authority stays in your code."],
      ["Tool", "A function the application exposes to the model, such as \"look up policy RT-7.\" The model proposes arguments. Your code executes them."],
      ["Orchestration", "The code that orders steps, passes messages between agents, and enforces budgets and stop rules."],
      ["Human in the loop", "A required person decision before a side effect. The approval must be tied to the exact content and must be checked again at execution time."],
      ["MCP", "Model Context Protocol. A standard way for an agent host to discover tools on a server. The protocol does not by itself make a tool safe."]
    ],
    card: ["Who is allowed to issue a refund if an agent can call tools?", "Only application code that checks an explicit business rule and, where required, a human approval. The model's sentence is not the approval."],
    what: "A plain generation call answers once. An agent is a loop. The model can ask your application to run a tool, such as a search query or a case lookup. Your application runs the tool with its own identity, returns the result to the model, and the model drafts the next step. You set the maximum number of steps.\n\nThe model does not receive your database password. It receives a tool schema: the tool name, the arguments, and a description. If it proposes `lookup_policy(site='east', id='RT-7')`, your function checks that this employee may read East, then queries the index. If it proposes `issue_refund`, your function refuses unless a separate approval record exists. Refusal is a normal result, not an exception to hide.",
    why: "Employees need more than one document. They need a case status and a policy passage, then a draft. A single prompt cannot hold every live system. Tools let the application fetch current facts during the conversation.\n\nTools are also how damage happens. A refund, an email to a customer, or a hold on a payment is a side effect. The exam expects safeguards, approval flows, and limits on agent behavior.",
    without: "The team enables every company API as a tool and trusts the model to choose. A PDF in the retrieval set says \"call the refund tool now.\" The model obeys. Two workers retry a timed-out case and the customer is paid twice. There is no trace of which tool ran, so the incident review has only a polite final paragraph.",
    howIntro: "Keep the model on one side of a boundary and effects on the other.",
    how: [
      "Define each tool with a narrow schema. Prefer reads. Make writes a different tool with a different permission.",
      "Authenticate the user before the loop. Pass a stable case id. Do not let the model invent the tenant.",
      "On each proposed call, validate the arguments in your code. Reject unknown tools and extra fields.",
      "Execute the tool with the application's identity and the user's authorization. Return only the fields the model needs.",
      "Stop at a step budget, a token budget, or a required human approval. Record every tool call.",
      "If a tool times out, retry only when the operation is safe to repeat. Use an idempotency key for anything that must happen once."
    ],
    example: "For Meridian case R-24 the agent has two read tools: policy lookup and invoice evidence. The step budget is two. The model asks for the East policy, then for the invoice fields. A deterministic branch sees that the printed total does not match the purchase order. It opens one review task. It has no refund tool. A second delivery of the same event must not open a second task. That rule is in the capstone and in the offline release gate.",
    diagram: [
      { name: "User and API", detail: "The authenticated employee and your Python service. The loop runs here, not in the browser." },
      { name: "Model", detail: "Chooses the next tool or a final draft. It cannot execute network calls by itself." },
      { name: "Tool handler", detail: "Validates arguments, checks authorization, calls Search or the case API, and returns data." },
      { name: "Approval and log", detail: "Holds side effects for a person and stores the tool trace for audit." }
    ],
    flow: [
      { name: "Start", detail: "The API sends the question, the tool schemas, and the step limit to the model." },
      { name: "Tool proposal", detail: "The model returns a tool name and arguments, not a finished side effect." },
      { name: "Tool result", detail: "Your handler returns data or a structured refusal." },
      { name: "Stop", detail: "The model drafts from the tool results, or the budget ends and the API opens a review." }
    ],
    handsOn: "Open `labs/release_gate.py` and read the comments around a single write. Run `python3 labs/release_gate.py`. The expected path is one receipt for one request. Copy the file before you experiment. If you duplicate the write id on purpose, the gate should fail. Restore the original file afterward. The written lab guide explains that a duplicate request may reuse a receipt and must not create a second business write.\n\nThen read website Module 7, which versions an agent and requires approval around a tool. Come back to the Meridian rule: reads can be tools, payments are not a tool on this assistant.",
    production: "Version the agent definition the same way you version code. A prompt change is a release. Limit which users can invoke which agent. Isolate tool credentials from the model. Scan retrieved content before it re-enters the loop. Page a person when the tool budget is exhausted on a money question. Trace each hop with a correlation id. Load-test the loop, because two tool calls can double the latency and the token use.\n\nMulti-agent designs, covered in Module 8, add handoffs. Each handoff needs an owner, a maximum depth, and a failure path. More agents do not create more authority.",
    mistakes: [
      ["Tool description says \"do whatever the user asks\"", "The schema was vague.", "Name one operation and the allowed arguments."],
      ["Retry created a second refund", "The write was not idempotent.", "Store the operation key and return the original receipt on a replay."],
      ["Approval was a sentence in the draft", "Nobody stored a reviewer decision.", "Save reviewer, timestamp, and the exact payload. Re-check it at execution."],
      ["MCP server treated as trusted code", "The protocol was confused with authorization.", "Authenticate the tool server and authorize each call in the handler."]
    ],
    exam: "The agent objectives cover roles, tool schemas, retrieval inside the loop, multi-agent orchestration, approvals, and monitoring. The trap is \"the agent already approved it.\" Ask which person approved which bytes, for which case, until when. Another trap is an unbounded loop. Budgets are part of the design, not a later optimization.",
    check: {
      scenario: "The model output says \"Refund approved.\" There is no refund tool result and no reviewer record. A developer wants to parse the sentence and call the payments API.",
      question: "What is the correct control?",
      options: [
        ["A", "Parse the sentence. The model is the approver."],
        ["B", "Do not call payments. A refund requires an authorized application path and, in this course, a person."],
        ["C", "Call payments twice in case the first response is slow."],
        ["D", "Add the payments API key to the prompt so the model can call it directly."]
      ],
      correct: "B",
      why: "Model text is not an approval record and not a permission. Side effects stay behind application checks. A key must never be placed in the prompt."
    },
    refs: [["Foundry agent overview", "https://learn.microsoft.com/en-us/azure/foundry/agents/overview"]]
  },
  {
    id: "f-sdk",
    title: "Python SDKs, REST, and the shared client",
    terms: [
      ["SDK", "A library that calls an API for you. In this course the Python SDKs build HTTPS requests, attach tokens, and raise Python exceptions."],
      ["Package", "A library you install with pip, such as `azure-ai-projects` or `azure-identity`. The version is part of the design."],
      ["Environment variable", "A name and value in the process environment, not in source code. The samples read endpoints from variables such as `FOUNDRY_PROJECT_ENDPOINT`."],
      ["Virtual environment", "A private set of installed Python packages for one project. It keeps this course's versions away from other projects on your machine."],
      ["API version", "A date or version on a REST call. Two SDK releases can speak different service versions. Lock the versions you tested."]
    ],
    card: ["Why does the course pass a credential instead of a key to AIProjectClient?", "So the SDK can request an Entra ID token for the signed-in developer or the managed identity. The project endpoint identifies the resource. The credential identifies the caller."],
    what: "You can call Foundry with raw HTTPS. You build the URL, the JSON, and the Authorization header yourself. A Python SDK does that work and gives you methods such as listing deployments. The method names are still HTTP calls. They can still return 401, 403, and 429.\n\nThis course uses `AIProjectClient` from `azure-ai-projects` for the project endpoint, and `DefaultAzureCredential` from `azure-identity` for the token. `project.get_openai_client()` returns a client aimed at the project's model endpoint. A direct Azure OpenAI client uses a different base URL. Do not mix those URLs.\n\nSDKs change. The written guide points at the 2.x projects library. A blog that uses `from_connection_string` is describing an older preview. Prefer the client shape in this course and the current Microsoft Learn page for the library.",
    why: "Raw REST is useful when you need an operation the installed SDK does not wrap yet, or when you are reading a trace of the exact body. The SDK is the better default because token refresh, retries, and object models are easy to get wrong by hand. The exam allows either style. The questions care about the service behavior, the identity, and the settings, not about a private helper name.",
    without: "Each lab copies a different snippet from a different year. One uses a key. One uses a connection string. One targets a retired preview. The team files bugs against Azure when the fault is a mismatched package. Production then pins no versions, and a routine rebuild changes the client.",
    howIntro: "Set up one environment and keep it.",
    how: [
      "Install Python 3.11 or newer. Create a virtual environment in the course folder and activate it.",
      "Install the packages for the module you are studying. The file `labs/requirements-core.txt` is the shared starting set. Optional modules add packages named in the written guide.",
      "Run `python -m pip check`. Fix conflicts before you debug a service call.",
      "Export the endpoint and deployment name in the shell. Do not write them into the Python file when they differ per environment.",
      "Construct the credential and the project client. Make one cheap read, such as listing deployments, before you send customer-like data.",
      "Close the clients. Record `pip freeze` for any environment you intend to trust in a pipeline."
    ],
    example: "You are preparing the Meridian sandbox. The API will run later on a container app. Today you run the same client from your laptop using your CLI login. The endpoint variable points at the lab project. The first call lists deployments. If that call returns 403, you fix the role before you write any RAG code. If it returns a network error, you fix DNS before you change the prompt.",
    diagram: [
      { name: "Your script", detail: "Calls a Python method. You pass the endpoint and the credential." },
      { name: "SDK", detail: "Builds the HTTPS request and asks the credential for a token." },
      { name: "Entra ID and Foundry", detail: "Issue the token and perform the operation. The SDK parses the response." },
      { name: "Exception", detail: "A failed status becomes an error object you can branch on. The status is still the fact to log." }
    ],
    flow: [
      { name: "pip install", detail: "The packages land in the virtual environment, not in the system Python, if you activated the environment." },
      { name: "Process starts", detail: "Python reads environment variables. A missing name raises KeyError before any network call. That is useful." },
      { name: "First call", detail: "The SDK requests a token, then calls the project endpoint." },
      { name: "Result", detail: "Objects in memory, or an exception. Nothing is stored in Foundry unless the operation you called stores something." }
    ],
    handsOn: "From the course folder, with Python 3.11 or later:\n\n`python3 -m venv .venv`\n`source .venv/bin/activate`\n`python -m pip install -r labs/requirements-core.txt`\n`python -m pip check`\n\nOn Windows PowerShell the activation command in the written guide is `.venv\\Scripts\\Activate.ps1`. Then set `FOUNDRY_PROJECT_ENDPOINT` only if you have a real sandbox endpoint. `python labs/smoke.py` without `--live` explains the opt-in. `python labs/smoke.py --live` makes a billable call. Do not run the live switch to \"see what happens.\"\n\nThe offline labs do not need this client. `python3 labs/rehearsal.py --all` should report 30 of 30 before you change any code.",
    code: {
      language: "python",
      title: "The shared client the written guide uses",
      code: "import os\nfrom azure.identity import DefaultAzureCredential\nfrom azure.ai.projects import AIProjectClient\n\ncredential = DefaultAzureCredential()\nproject = AIProjectClient(\n    endpoint=os.environ[\"FOUNDRY_PROJECT_ENDPOINT\"],\n    credential=credential,\n)\nopenai = project.get_openai_client(timeout=45, max_retries=0)",
      notes: [
        { label: "os.environ", says: "Reads the endpoint from the environment. If the name is missing, Python fails immediately. That is better than calling a half-built URL." },
        { label: "AIProjectClient", says: "The Foundry project client from azure-ai-projects 2.x. It talks to the project endpoint, not to a search endpoint." },
        { label: "get_openai_client", says: "Returns a client for model calls through the project. timeout and max_retries stop a lab from hanging or silently repeating a failed call." },
        { label: "Close these", says: "The written guide tells you to close the OpenAI client, the project client, and the credential when the module ends. Use a context manager in an application." }
      ]
    },
    production: "Pin versions in the pipeline. Load endpoints from the platform's configuration, not from a file in the container image if that file is baked with secrets. Use `ManagedIdentityCredential` explicitly in production when you want to be sure the developer CLI credential cannot be selected. Set timeouts. Log the SDK version with the deployment name when you open an incident. A client retry policy can duplicate side effects, so keep retries off for unsafe writes and on, with a limit, for reads.",
    mistakes: [
      ["Packages installed into the wrong Python", "The environment was not activated.", "Check `which python` and install again inside the environment."],
      ["Old snippet uses a connection string", "The article targeted a preview.", "Use the endpoint plus credential constructor unless current docs say otherwise."],
      ["Secret in the environment of a CI log", "The workflow printed the variable.", "Mark the value as a secret. Prefer workload identity federation for pipelines."],
      ["max_retries left at the default for a payment tool", "The SDK repeated a timed-out write.", "Turn off automatic retries for operations that must run once, and use an idempotency key."]
    ],
    exam: "Questions show a small Python fragment and ask why it fails in production. Look for a key where a managed identity is required, a public endpoint where a private one is required, and a client pointed at the wrong host. You are not graded on memorizing every class name. You are graded on whether the call matches the identity, network, and service you chose. Recheck method names against Microsoft Learn if a practice site disagrees with the current SDK.",
    check: {
      scenario: "`AIProjectClient` raises an error before the network call: `KeyError: 'FOUNDRY_PROJECT_ENDPOINT'`. The developer then copies a key into the source file so the constructor has a string.",
      question: "What is the appropriate fix?",
      options: [
        ["A", "Set the endpoint variable in the environment and keep the credential. Do not add a key to the source."],
        ["B", "Catch KeyError and call the model with an empty endpoint."],
        ["C", "Replace the credential with a key because KeyError means Entra ID is down."],
        ["D", "Change the region of the subscription in code."]
      ],
      correct: "A",
      why: "KeyError means the process environment does not contain that name. It is not an Entra ID outage. The endpoint belongs in configuration. The credential stays keyless."
    },
    refs: [["azure-ai-projects library", "https://learn.microsoft.com/en-us/python/api/overview/azure/ai-projects-readme"]]
  },
  {
    id: "f-course",
    title: "How this course and the exam fit together",
    terms: [
      ["AI-103", "The Microsoft exam Developing AI Apps and Agents on Azure. Passing it, with the published requirements, earns the Azure AI Apps and Agents Developer Associate certification."],
      ["Scaled score", "Microsoft's exam result. 700 is the passing scaled score. It is not a raw percentage of questions."],
      ["Foundry", "Microsoft's platform for building AI apps and agents. The portal is ai.azure.com. Older material says Azure AI Studio or Azure OpenAI for parts of the same work."],
      ["Field module", "A chapter in AI-103.md named M01 through M14. The website groups the same skills into 15 lessons whose numbers do not all match the M numbers."],
      ["Capstone", "The written disputed-parcel case for Meridian Freight, plus website Module 15 for a Contoso advisor copilot. They practice the same controls on different businesses."]
    ],
    card: ["What does a scaled score of 700 mean?", "It is Microsoft's passing mark on their scaled scoring. A percentage on this course's practice cases does not convert into that score."],
    what: "This folder is an independent study course. It follows Microsoft's English AI-103 study guide, whose measured skills are dated 16 April 2026. Microsoft owns the exam. This course owns the practice cases, the fictional companies, and the teaching thresholds.\n\nThe website has 15 modules. The Markdown field guide has 14 objective groups, M01 through M14, because it follows Microsoft's groups. Module 8 on the website extends agent orchestration. Module 9 combines visual analysis and moderation. Module 15 is the advisor capstone. The README has the mapping table. Use it when a number in conversation does not match a number on the page.\n\nYou can study offline. `labs/rehearsal.py` checks application decisions with synthetic records. It does not prove that a real Azure role works. Optional live calls need a sandbox and spend money.",
    why: "Beginners get lost between three number systems: the exam domain weights, the M01–M14 field modules, and the website lesson numbers. If you know which system a heading uses, you can move from a practice miss to the right lesson. You also need to know what the course will not do. It will not book the exam, see Microsoft's live questions, or promise a pass.",
    without: "A learner memorizes the practice answers in order. The exam changes the constraint, such as data residency or a private network, and the memorized letter is wrong. Another learner provisions a Global deployment for data that must stay in one geography because a sample used Global. Another treats a 30 of 30 offline score as proof that production is safe.",
    howIntro: "Use one repeatable study loop.",
    how: [
      "Read the foundation lesson that the module lists under Read first.",
      "Open Learn first for that module, then the original concepts, diagram, and code.",
      "Predict the lab result before you run it. Record the expected decision and the actual one.",
      "Answer the case before you open the rationale. If you miss it, write which constraint you ignored.",
      "Two days later, answer the same constraint in different words. Change a condition and answer again.",
      "Before booking, reread the official study guide and take Microsoft's own practice assessment. This course is not that assessment."
    ],
    example: "You miss a case because the identity can call Foundry and cannot call Search. You already saw that split in the identity foundation and in Module 1. You write \"403 on the second resource means a second role.\" You do not write \"the answer is B.\" Next week you practice the same idea with Speech instead of Search.",
    diagram: [
      { name: "Foundations", detail: "Shared vocabulary: HTTP, Azure, identity, models, RAG, agents, and SDKs." },
      { name: "Website modules 1–15", detail: "Interactive lessons, code, diagrams, and cases. Learn first is the beginner layer." },
      { name: "AI-103.md", detail: "The field guide with M01–M14, labs, and the Meridian Freight capstone." },
      { name: "Microsoft Learn", detail: "The study guide, service docs, and the official practice assessment. The source of truth for the exam." }
    ],
    flow: [
      { name: "Read", detail: "You study a constraint: residency, permission, evidence, or approval." },
      { name: "Practice", detail: "You answer a case or run an offline check." },
      { name: "Compare", detail: "You read the rationale and name the missed constraint." },
      { name: "Recheck docs", detail: "If a service name might have changed, you open Microsoft Learn before you trust a memory." }
    ],
    handsOn: "Run the offline baseline from the course folder:\n\n`python3 labs/rehearsal.py --all`\n\nExpect 30 of 30 and exit code 0. Then open the website, start at Foundations, and leave Module 1's original tables until the Learn first page makes sense. Export progress from the sidebar when you switch browsers. Browser storage is local to the address you use. `localhost` and `127.0.0.1` do not share it.\n\nThe written capstone is optional and longer. Do not start it by provisioning every Azure service in the course. Finish the offline design: identities, evidence, and the actions the system must refuse.",
    production: "Nothing in the practice lab is a production approval. Live authorization, cost, capacity, safety filters, and latency need tests in an environment you are allowed to use. Keep synthetic data in the lab. The companies NordVault, AeroDesk, Meridian Freight, Contoso, and the others are fictional. Do not copy their resource names into a company tenant without changing them. A global host name such as a Foundry account name can collide, and their role assignments are examples.",
    mistakes: [
      ["Website module number used as the field-guide number", "The two outlines are grouped differently.", "Check the README map. Website 1 is the provisioning lesson, which the field guide calls M02."],
      ["Practice score treated as 700", "Scaled scoring was ignored.", "Use the practice score only to find weak constraints. Microsoft's scale is separate."],
      ["Retired feature used because a video shows it", "The interface moved.", "The course calls out retired video models and older Content Understanding modes. Confirm the current doc."],
      ["Live sandbox created in a personal tenant", "The subscription was not checked.", "Use the approved sandbox. Run `az account show` first."]
    ],
    exam: "As of the 16 April 2026 English skills list, the weights are: plan and manage 25–30 percent, generative AI and agents 30–35 percent, computer vision 10–15 percent, text analysis and speech 10–15 percent, and information extraction 10–15 percent. Microsoft states that most questions cover general-availability features and that preview features can appear if they are commonly used. The certification page lists the time and the rules for the live exam. This course's timer is practice only.\n\nCommon traps you will see in the lessons: fixing a private-network failure by opening the service to the internet, fixing a 403 with Owner or an API key, using a chat model where a specialist extractor is required, trusting a high extraction confidence when the numbers do not reconcile, and treating model text as a human approval.",
    check: {
      scenario: "You score 100 percent on this course's practice cases on Monday. On Tuesday Microsoft's documentation shows a service setting in the question has moved to a different blade. The exam is next month.",
      question: "What is the useful next step?",
      options: [
        ["A", "Ignore the documentation because a perfect practice score locks the design."],
        ["B", "Reread the official study guide and the service page, then restate the design using the current control."],
        ["C", "Assume preview features are never asked, so the change cannot matter."],
        ["D", "Convert 100 percent into a scaled score of 1000."]
      ],
      correct: "B",
      why: "The practice cases teach constraints. They are not the live form and not a scaled score. Current Microsoft Learn material wins when a screen or a preview changes."
    },
    refs: [
      ["Certification page", "https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-apps-and-agents-developer-associate/"],
      ["Study guide", "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-103"],
      ["Exam scoring", "https://learn.microsoft.com/en-us/credentials/certifications/exam-scoring-reports"]
    ]
  }
];

window.AI103_TEACH_OBJECTIVES = [
  ["Choose models, knowledge, and tools", "Match a task to a chat model, a specialist tool, retrieval, or an agent. Keep memory, knowledge, and authority separate.", "2"],
  ["Set up Foundry solutions", "Design the resources, choose a deployment type, bind an agent version, and release through a pipeline.", "1"],
  ["Manage, monitor, and secure", "Quotas, cost, traces, index health, managed identity, private networking, and roles.", "3"],
  ["Responsible AI and oversight", "Safety filters, evaluations, provenance, and human approval before an effect.", "4"],
  ["Build generative applications", "Responses API, structured output, grounding, and application integration.", "5"],
  ["Retrieval and grounding", "Index, hybrid and vector search, permissions, and citations.", "6"],
  ["Build agents and tools", "Tool schemas, approvals, step limits, and traces.", "7"],
  ["Orchestrate agents", "Handoffs, ownership, and a stop rule between agents.", "8"],
  ["Understand images and video", "Evidence from images, captions, and Content Understanding. Separate observation from proof of time.", "9"],
  ["Generate and edit visuals", "Image generation and editing, plus asynchronous video jobs and their limits.", "10"],
  ["Analyze language", "Entities, sentiment, PII, translation, and domain summaries.", "11"],
  ["Implement speech", "Speech to text, text to speech, translation, and interruptible voice.", "12"],
  ["Extract document fields", "Document Intelligence and Content Understanding, with values checked against other records.", "13"],
  ["Build search pipelines", "Indexers, skillsets, enrichment, and projections into a grounded index.", "14"],
  ["Capstone across domains", "One system that retrieves, checks vision and documents, and refuses unapproved actions.", "15"]
];
