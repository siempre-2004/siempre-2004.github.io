# Deployment

## Current free hosting

The deployable files live under `history-atlas/` in `siempre-2004/siempre-2004.github.io`. The existing GitHub Pages publication serves them at `https://siempre-2004.github.io/history-atlas/`. Relative asset paths and fragment-based navigation support this subdirectory without a router fallback. No account or ChatGPT login is required to browse it.

The source is maintained separately in `siempre-2004/historical-atlas`. A Sites source checkout remains a development/backup publication. `.openai/` metadata and credentials must never be included in the public GitHub Pages directory.

This release adds only the atlas directory to the portfolio repository. It does not change the portfolio homepage, root Pages settings or the existing workflow. Publication must use a current base tree and expected-head update to avoid overwriting concurrent portfolio work.

## Mainland China access

Removing a ChatGPT domain does not establish reliable routing in mainland China. GitHub Pages is an offshore free endpoint, and its accessibility varies by network. No nationwide availability claim is made.

For a dedicated regional deployment, the owner needs a chosen cloud account and hosting resource, plus a domain for a durable HTTPS address. Hong Kong hosting avoids the mainland ICP filing step for that hosting location; mainland hosting requires the applicable ICP filing. Actual latency and availability still need tests on the user's target networks. Official references:

- https://help.aliyun.com/zh/website/do-i-need-to-file-after-purchasing-a-domain-name
- https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site

## Portable static build

Run `npm run build`; deploy the contents of `dist/` to the desired static document root. Keep data, source scripts, licenses and attribution files together. There is no server process, database, API key, third-party font request or third-party map tile service at runtime. Do not send `.openai/`, `.git/`, test state, tokens or local credentials to another host.
