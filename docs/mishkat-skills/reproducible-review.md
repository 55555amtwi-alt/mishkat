# Reproducible review environment

Run from the repository root on Linux x86_64, using a **new absolute path outside the checkout**:

```sh
bash docs/mishkat-skills/prepare-review-tools.sh /tmp/mishkat-review-tools
```

This stages immutable full upstream source checkouts for Impeccable 4.13.1, Taste 2.5.1 and Designlang 13.4.1 plus the verified Impeccable engine. Sources are not added to the public Mishkat repository. The independent review workspace copies the existing 40 skill definitions and adds two modern **discovery-only** definitions: Impeccable exact SKILL.md and Taste with its top-level Stop hook removed. Both have implicit invocation disabled. No assets or executables from these two skills are copied into the fixture, so it is not a runnable design workspace. Do not open it for model turns or invoke these definitions. Upstream originals remain intact in upstream/. Designlang dependencies are installed only in the previously tested isolated CI job; this setup does not install them on a user's host.

The separate CI discovery job downloads the official Codex rust-v0.174.0 Linux x64 release, verifies SHA-256, and runs the App Server in a read-only, offline, non-root container. It sends initialize and skills/list only. A passing result proves actual discovery of the 42 fixture definitions, not agent selection, inference, full integration or approval for use. No API key or ChatGPT session is supplied. The image is pinned to the observed digest. No application files, databases, deployments, or production credentials are touched. Full tool review and authenticated agent invocation remain outside this test.
