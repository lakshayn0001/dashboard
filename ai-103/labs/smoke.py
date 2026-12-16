"""Explicit opt-in connectivity check for a Microsoft Foundry sandbox."""
import argparse
import os
from urllib.parse import urlsplit


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--live", action="store_true",
                        help="send one billable request using the configured identity")
    args = parser.parse_args()
    if not args.live:
        print("Offline. To test an authorized Azure project use --live.")
        return 0
    endpoint = os.environ["FOUNDRY_PROJECT_ENDPOINT"].rstrip("/")
    deployment = os.environ["MODEL_DEPLOYMENT"].strip()
    parts = urlsplit(endpoint)
    if not (parts.scheme == "https" and parts.hostname and
            parts.hostname.endswith(".services.ai.azure.com") and
            parts.path.startswith("/api/projects/") and parts.path.split("/")[-1]
            and not parts.query and not parts.fragment and not parts.username
            and not parts.password and parts.port in (None, 443) and deployment):
        raise ValueError("Expected a public Azure Foundry project URL and deployment name")
    from azure.identity import DefaultAzureCredential
    from azure.ai.projects import AIProjectClient
    with DefaultAzureCredential() as identity:
        with AIProjectClient(endpoint=endpoint, credential=identity) as project:
            with project.get_openai_client(max_retries=0, timeout=30) as client:
                result = client.responses.create(
                    model=deployment, input="Reply with READY.", store=False,
                    max_output_tokens=800)
                passed = result.status == "completed" and result.output_text.strip() == "READY"
                print("Response status:", result.status, "Expected text:", passed)
                return 0 if passed else 1


if __name__ == "__main__":
    raise SystemExit(main())
