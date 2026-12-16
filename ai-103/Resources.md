# AI-103 · Videos and practice resources

The [in-app library](http://localhost:8765/#library) has 26 Microsoft Learn episodes and 10 additional Microsoft sessions. On macOS, double-click **Start Course.command** in this folder for local streaming. See [setup and offline options](README.md).

Use the module numbers below for the website. Episode numbers follow Microsoft Learn’s video sequence. Each video link opens the course player. Press Play, or choose a chapter shortcut to start at a demo or knowledge check. GitHub and Microsoft Learn links open the original resources.

Choose one topic, predict what the demo will produce, then compare it with the sample and try the exercise. Use synthetic inputs. Review resource costs, permissions and cleanup before running cloud examples.

## 1 · Foundry Architecture, Security & Networking

- Episode 1 · [Plan and prepare to develop AI solutions on Azure](http://localhost:8765/#library/PE_7sP3uN5k)
- Microsoft Developer · [Zero-Trust AI Agents: Secure Microsoft Foundry Workflows](http://localhost:8765/#library/bEP3upJcurQ)

[GitHub · Private Foundry deployment in Bicep](https://github.com/microsoft-foundry/foundry-samples/blob/main/infrastructure/infrastructure-setup-bicep/15-private-network-standard-agent-setup/README.md) · [Learn · Private networking for Foundry agents](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/virtual-networks) · [Practice lab](index.html#module/1/lab)

Draw the caller-to-agent and agent-to-Search paths. Label the identity, role and private DNS lookup needed for each hop.

## 2 · Model Catalog, Deployment Tiers & Router

- Episode 2 · [Select, deploy, and evaluate Microsoft Foundry models](http://localhost:8765/#library/71gi8ULxPZQ)
- Microsoft Developer · [One model deployment to route them all](http://localhost:8765/#library/cify-SUpqz4)

[GitHub · Model router Python examples](https://github.com/Azure-Samples/insideMF/tree/main/Samples/Model-Router/Python) · [Learn · Model router and routing profiles](https://learn.microsoft.com/en-us/azure/foundry/openai/concepts/model-router) · [Practice lab](index.html#module/2/lab)

Compare a simple support question with a complex one. Record the selected model, estimated cost and whether each answer met your acceptance criteria.

## 3 · Observability, Evals & Red Teaming

- Microsoft Azure Developers · [Observe and evaluate agents for quality and safety in Microsoft Foundry](http://localhost:8765/#library/JQFyd-RvfGo)

[GitHub · Evaluate agent traces in Python](https://github.com/Azure/azure-sdk-for-python/blob/main/sdk/ai/azure-ai-projects/samples/evaluations/sample_evaluations_builtin_with_traces.py) · [Learn · Evaluate deployed agent interactions](https://learn.microsoft.com/en-us/azure/foundry/observability/how-to/cloud-evaluation-deployed-interactions) · [Practice lab](index.html#module/3/lab)

Select two synthetic traces, one successful and one failed. Choose a suitable evaluator and identify the first span where their outcomes diverge.

## 4 · Responsible AI & Content Safety

- Episode 6 · [Implement a responsible generative AI solution in Microsoft Foundry](http://localhost:8765/#library/H5wPr-Ca2UM)
- Microsoft Developer · [My agent said something it shouldn't have](http://localhost:8765/#library/Sae2yyNEQNM)

[GitHub · Handle a blocked request in Python](https://github.com/Azure-Samples/ai-quality-safety-demos/blob/main/samples/chat_error_jailbreak.py) · [Learn · Prompt Shields and indirect attacks](https://learn.microsoft.com/en-us/azure/ai-services/content-safety/concepts/jailbreak-detection) · [Practice lab](index.html#module/4/lab)

Map each input to the guardrail that should inspect it. Write a safe fallback for a blocked response that excludes the original private text.

## 5 · Responses API, Structured Outputs & Fine-Tuning

- Episode 3 · [Develop a generative AI chat app with Microsoft Foundry](http://localhost:8765/#library/tXPry-BRVRs)
- Episode 5 · [Optimize generative AI model performance with Microsoft Foundry](http://localhost:8765/#library/Ocx76q4p9ME)
- Microsoft Reactor · [Python + AI: Structured Outputs](http://localhost:8765/#library/VRB_-k-uXOg)

[GitHub · Responses API and Pydantic example](https://github.com/Azure-Samples/python-openai-demos/blob/main/structured_outputs_basic.py) · [Learn · Structured outputs in Azure OpenAI](https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/structured-outputs) · [Practice lab](index.html#module/5/lab)

Adapt the calendar schema to a claim with a category and reference number. Test a well-formed response containing a nonexistent reference and reject it using a trusted lookup.

## 6 · RAG, Hybrid Search & Foundry IQ

- Episode 10 · [Build knowledge-enhanced AI agents with Foundry IQ](http://localhost:8765/#library/c9zns7PX0Io)
- Microsoft Mechanics · [Foundry IQ for Multi-Source AI Knowledge Bases](http://localhost:8765/#library/bHL1jbWjJUc)

[GitHub · Build 2026 lab on multi-source retrieval](https://github.com/microsoft/Build26-LAB532-from-data-to-context-agent-ready-knowledge-with-foundry-iq) · [Learn · Create a Foundry IQ knowledge base](https://learn.microsoft.com/en-us/azure/search/search-agentic-retrieval-how-to-create) · [Practice lab](index.html#module/6/lab)

Choose two sources from the lab. Write a question requiring both, predict the citations, then remove access to one source and define a safe partial answer.

## 7 · Foundry Agent Service & MCP HITL

- Episode 4 · [Develop generative AI apps that use tools](http://localhost:8765/#library/N5DcQ-ZNp_M)
- Episode 7 · [Develop AI agents with Microsoft Foundry and Visual Studio Code](http://localhost:8765/#library/EmBPT_tIs8Y)
- Episode 8 · [Integrate custom tools into your agent](http://localhost:8765/#library/uEEjq-yQw_c)
- Episode 9 · [Integrate MCP tools with Azure AI agents](http://localhost:8765/#library/pQ9yEEcXNeE)
- Microsoft Developer · [Microsoft Foundry with Adrian Twarog: Build Your First Agent](http://localhost:8765/#library/-B9pIyQfaSU)

[GitHub · Python MCP approval example](https://github.com/Azure/azure-sdk-for-python/blob/main/sdk/ai/azure-ai-projects/samples/agents/tools/sample_agent_mcp.py) · [Learn · Connect agents to an MCP server](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/model-context-protocol?pivots=python) · [Practice lab](index.html#module/7/lab)

Find the sample’s automatic approval. Sketch a replacement that shows the reviewer the exact action and rejects an expired or changed request.

## 8 · Microsoft Agent Framework & A2A

- Episode 12 · [Build agent-driven workflows using Microsoft Foundry](http://localhost:8765/#library/ChGunV55YiU)
- Episode 13 · [Develop an AI agent with the Microsoft Agent Framework](http://localhost:8765/#library/WznrISPGx-g)
- Episode 14 · [Orchestrate a multi-agent solution using the Microsoft Agent Framework](http://localhost:8765/#library/l3oAcAWySlE)
- Microsoft Reactor · [Python + Agents: Orchestrating advanced multi-agent workflows](http://localhost:8765/#library/WtZbDrd-RJg)

[GitHub · Python fan-out and fan-in workflow](https://github.com/microsoft/agent-framework/blob/main/python/samples/03-workflows/parallelism/fan_out_fan_in_edges.py) · [Learn · Compare workflow orchestration patterns](https://learn.microsoft.com/en-us/agent-framework/workflows/orchestrations/) · [Practice lab](index.html#module/8/lab)

Trace the three specialist branches into the aggregator. Decide how the workflow should respond if the legal branch times out.

## 9 · Image Analysis 4.0 & Visual Safety

- Episode 22 · [Develop a vision-enabled generative AI application](http://localhost:8765/#library/Xlo-VDqYrz4)
- Episode 24 · [Analyze images with Content Understanding](http://localhost:8765/#library/PLbh3DdyZS8)

[GitHub · Build a visual chat app in Python](https://github.com/MicrosoftLearning/mslearn-ai-vision/blob/main/Instructions/Exercises/01-gen-ai-vision.md) · [Learn · Vision-enabled generative apps](https://learn.microsoft.com/en-us/training/modules/develop-generative-ai-vision-apps/) · [Practice lab](index.html#module/9/lab)

Ask the same question about the front and obscured package photos. Record which claims lose visible support.

## 10 · Multimodal vision, image editing and video

- Episode 23 · [Generate images and video](http://localhost:8765/#library/XNeW6L8wj9k)

[GitHub · Generate an image with Python](https://github.com/MicrosoftLearning/mslearn-ai-vision/blob/main/Instructions/Exercises/02-generate-image.md) · [Learn · Image generation in Foundry](https://learn.microsoft.com/en-us/training/modules/generate-images-azure-openai/) · [Practice lab](index.html#module/10/lab)

Change one detail in the brief and compare the two image outputs. Use the offline exercise to check frame boundaries before approving a video edit.

The video includes historical Sora workflows. Check the [retired models list](https://learn.microsoft.com/en-us/azure/foundry/openai/concepts/retired-models) and use the local frame exercise if the capability is unavailable.

## 11 · NLP, Translation & Language MCP

- Episode 15 · [Analyze text with Azure Language in Foundry Tools](http://localhost:8765/#library/-Ln7aW38gxI)
- Episode 16 · [Develop a text analysis agent with the Azure Language MCP server](http://localhost:8765/#library/O1tc09coYO4)
- Episode 21 · [Translate text and speech with Microsoft Foundry Tools](http://localhost:8765/#library/bnPIZUZjDyA)

[GitHub · Connect an agent to Language MCP](https://github.com/MicrosoftLearning/mslearn-ai-language/blob/main/Instructions/Exercises/02-language-agent.md) · [Learn · Text analysis agents with MCP](https://learn.microsoft.com/en-us/training/modules/develop-text-analysis-agent-language-mcp/) · [Practice lab](index.html#module/11/lab)

Create a fictional complaint in two languages. Compare extracted entities and verify that names are redacted before logging either version.

## 12 · Speech SDK & Voice Live API

- Episode 17 · [Develop a speech-capable generative AI application](http://localhost:8765/#library/C5ZE-mzU1wA)
- Episode 18 · [Create speech-enabled apps with Microsoft Foundry](http://localhost:8765/#library/OQKQtqjZ1Wo)
- Episode 19 · [Develop a speech agent with the Azure Speech MCP server](http://localhost:8765/#library/mRfkydveXAs)
- Episode 20 · [Develop an Azure Speech Voice Live agent in Microsoft Foundry](http://localhost:8765/#library/FMfX6qo4LII)

[GitHub · Voice Live Python quickstarts](https://github.com/microsoft-foundry/voicelive-samples/blob/main/python/README.md) · [Learn · Voice Live agents in Foundry](https://learn.microsoft.com/en-us/training/modules/develop-voice-live-agent/) · [Practice lab](index.html#module/12/lab)

Replay the correction in the speech lab. Mark when playback must stop and which confirmed service number the agent may use.

## 13 · Document Intelligence vs. Content Understanding

- Episode 25 · [Analyze documents with Content Understanding](http://localhost:8765/#library/tWgf8ODQQv0)

[GitHub · Content Understanding Python SDK](https://github.com/Azure/azure-sdk-for-python/blob/main/sdk/contentunderstanding/azure-ai-contentunderstanding/README.md) · [Learn · Build a Content Understanding client](https://learn.microsoft.com/en-us/training/modules/analyze-content-ai-api/) · [Practice lab](index.html#module/13/lab)

Compare both sample invoices. Link each total to its source page, recompute the line items and route the discrepancy to a reviewer.

## 14 · AI Search Skillsets & Index Projections

- Episode 26 · [Create a knowledge mining solution with Azure AI Search](http://localhost:8765/#library/3E7ewqSwO8k)
- Microsoft Azure · [Supercharge GenAI development with Integrated Vectorization in Azure AI Search](http://localhost:8765/#library/iIhInwTTmkU)

[GitHub · Integrated vectorization in Python](https://github.com/Azure/azure-search-vector-samples/blob/main/demo-python/code/integrated-vectorization/readme.md) · [Learn · Build an integrated vectorization pipeline](https://learn.microsoft.com/en-us/azure/search/search-how-to-integrated-vectorization) · [Practice lab](index.html#module/14/lab)

Trace one document from Blob Storage through splitting and embedding. Identify the field that links each indexed chunk back to its source.

## 15 · Capstone Copilot & Exam Matrix

- Episode 11 · [Integrate your agent with Microsoft 365](http://localhost:8765/#library/eWYOZkFoNn4)
- Microsoft Reactor · [Python + AI: Retrieval Augmented Generation](http://localhost:8765/#library/DHebceyjCbk)

[GitHub · Full-stack Azure Search and OpenAI demo](https://github.com/Azure-Samples/azure-search-openai-demo) · [Learn · Baseline Foundry chat architecture](https://learn.microsoft.com/en-us/azure/architecture/ai-ml/architecture/baseline-microsoft-foundry-landing-zone) · [Practice lab](index.html#module/15/lab)

Draw the app, identity, retrieval and model boundaries. Mark where a revoked account should be denied and where a citation can be verified.

## Additional study tools

- [Official AI-103 course](https://learn.microsoft.com/en-us/training/courses/ai-103t00) · Use the Microsoft course outline to plan your next session and find training paths.
- [AI-103 study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-103) · Check the current exam objectives and domain weights before your final review.
- [Microsoft practice assessment](https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-apps-and-agents-developer-associate/) · Use the practice assessment section to launch the official questions. Microsoft may ask you to sign in.
- [Exam interface sandbox](https://go.microsoft.com/fwlink/?linkid=2226877) · Try the exam controls and question formats before running a timed rehearsal.
- [Model Coder](https://microsoftlearning.github.io/ai-apps/model-coder/) · Practice the Python request structure in Microsoft Learning’s educational sandbox using synthetic data.
- [Retired models in Foundry](https://learn.microsoft.com/en-us/azure/foundry/openai/concepts/retired-models) · Check deployment availability when a video shows a previous model, including Sora 2.
- [AI agents for beginners](https://github.com/microsoft/ai-agents-for-beginners) · Study agent design patterns and contrast tool use, planning and multi-agent collaboration.
- [Generative AI for beginners](https://github.com/microsoft/generative-ai-for-beginners) · Review model selection, prompt design and grounding techniques with worked examples.
- [MCP for beginners](https://github.com/microsoft/mcp-for-beginners) · Explore the client, server and tool contracts before working through module 7.

[Study course](AI-103.md) · [Progress checklist](Progress.md) · [Course map](README.md)
