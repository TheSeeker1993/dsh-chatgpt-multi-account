# Changelog

## 0.5.22

- Add Agent Team to both tabs of the model picker. Read the native session projection, show an active-team indicator, and require confirmation before disabling teamwork in a used chat.
- Keep session mode and DSH 0.4's new-chat preference independent. Guard the latter by the settings revision. Do not change model defaults, account bindings or subagent permissions.
- Include the DSH compatibility work from the local 0.5.21 build. LLM Gateway and Remote 1.9.0 have separate DSH version requirements.

## 0.5.21 (local build)

- Admit DSH 0.4.0-alpha.1 through 0.5.0 inclusive without removing earlier ranges. Tested against 0.3.0-rc.5 and 0.4.0-rc.1 packages, not a 0.5 runtime.
- Support Cordis colon and legacy dot service keys without duplicate settings. Keep the picker available while settings load and reposition it when streaming moves the composer.
- Warn about automatic auxiliary routing independently of web search. Clarify profile-wide subagent permissions. No changes to account bindings, defaults, storage or slot search v1.
- Exercise both image offload event contracts, session-bound auxiliary requests and the client lifecycle. Allow the Gateway smoke test to pin another explicit version for coordinated upgrades.

## 0.5.20

- Provide Host-only `chatgptSlotSearch` v1 for LLM Gateway 1.9.0. Match the eight-character label in ChatGPT Link to the Gateway allowlist. Replacing the subscription invalidates the old permission.
- Run a single native hosted search under an account-only lease. Verify the requested binding at reservation and dispatch, require completion evidence and return only structured sources. No fallback to another account, DeepSeek or a paid OpenAI API.
- Add offline Gateway, Cordis and pi-ai integration coverage, including concurrent slots, cancellation and credential changes. Local search selection and Fetch settings remain unchanged.

## 0.5.19

- Keep account settings responsive when several OAuth grants expire together. Give sign-in and removal priority over queued quota checks without interrupting an active token rotation.
- Refresh active grants five minutes before expiry. Share refresh protection across quota, inference and search, and retry transient failures with increasing delays and `Retry-After` support.
- Distinguish saved credentials, verified access, temporary failures and required sign-in. Add a manual check, countdown and safe diagnostic copy without account identifiers or tokens.

## 0.5.18

- Retry the pre-generation catalog GET once after 500 ms on network failure or timeout, without caching those errors for the next dispatch. Recheck account identity before retrying.
- Report persistent failures as `DISCOVERY_FAILED` with actionable text on supported DSH versions. Never retry generation, authorization denials or rate limits through this path.

## 0.5.17

- Signal `IMAGE_OFFLOAD_REQUIRED` before loading more than 50 retained image occurrences. DSH can offload the oldest images and retry; tunnels must preserve the structured failure and `offloadImages` count.
- Reserve Astra video frames in the count and Base64 budget before checking history. Allow a deferred media replay after a recorded image offload in the same step.
- Verified the 53-to-43 image recovery path on DSH 0.3.0-rc.5 with a mock transport. The local limits remain 50 images and 20 MiB Base64.

## 0.5.16

- New ordinary chats honor saved account, model and reasoning settings. With no override or after clearing it, start with the first connected account, GPT-6.2 Sol and medium reasoning. Existing bindings and unavailable explicit defaults are never switched to another account.
- Allow DSH 0.3.0-rc.1 through 0.3.4 inclusive alongside the previous 0.2.2 range. Synthetic runtime checks passed on 0.3.0-rc.1 and rc.2; later versions are not yet verified.

## 0.5.15

- Move the Astra attachment action from the model picker to the standard composer **+ → Commands** menu. Select `/astra-media` for an actual upload. The built-in File action and other models are unchanged.
- Account for Codex's combined 64 MiB decoded audio budget (24 kHz mono PCM16), not just compressed file sizes. A 24:57 recording no longer sends both clips together.
- For recordings above that budget, Astra receives the first 20 minutes and can request the remainder on a separate step via `listen_audio` with `part: 2`. The second step consumes additional quota. If the tool is unavailable, submit the remaining clip separately.

## 0.5.14

- Add **Attach audio or video** to the active GPT-6.3 Astra menu. Desktop users can stage an actual file upload instead of an `@path` mention. Choosing a file never submits a message.
- Replace the generic file-reading hint with direct media input on the initial Astra request. Leave other routes unchanged.
- Add `listen_audio` and `view_video` for the latest eligible owner upload of each kind. Replay requires the same live session and account identity, accepts no paths and is limited to one attempt per turn.

## 0.5.13

- Stream media to temporary storage. Accept audio up to 100 MiB / 40 minutes and video up to 512 MiB / 20 minutes in GPT-6.3 Astra. These are local limits, not guaranteed server quotas.
- Encode long audio as AAC, split recordings over 20 minutes into two timestamped blocks in one request, and budget audio separately from images. Sample up to 20 frames including the beginning and end of longer videos.
- Preserve the standard DSH file reference on other models, including older Astra versions. Verified 20-minute audio, video with sound, and two audio blocks totalling 20:07 on a live account; the 40-minute boundary was tested locally.

## 0.5.12

- Send audio from new owner-uploaded MP3, WAV, OGG and M4A attachments to GPT-6.3 Astra as native audio. No transcription service or separate API key is required.
- Sample up to six timestamped JPEG frames and the first audio track from MP4, MOV, WebM and MKV files. This is not a continuous video stream or the hosted `video_read` tool.
- Require local FFmpeg and FFprobe with `fd` input. Limit media to one file per message, 32 MiB and 120 seconds. Do not recover uploads from paths, historical messages or helper requests.

## 0.5.11

- Show Ultra and Persistent only in the advanced picker. Allow selecting a standard effort to exit either mode in the compact picker.
- Fix invalid `maxImageBytes` on DSH 0.3.0-rc.1 by supplying the resolved image budget to the native adapter.

## 0.5.10

- Let the advanced picker use the available viewport height before scrolling. Keep the compact picker unchanged.

## 0.5.9

- Offer account-limited 272K, 500K and 872K context budgets in the advanced picker only. Host model metadata and per-call accounting use the selected window; Codex receives the original model ID.
- Add catalog-aware Max and Ultra, plus a separate Persistent switch for GPT-6.3 Astra. Confirm expensive modes before first use in the picker and keep them out of new-chat defaults.
- Adapt Codex reasoning modes locally in DSH. Persistent limits model requests to a 24-hour window per user turn within the running plugin, not an unattended cloud job.
- Refresh expired OAuth grants before checking mode availability at dispatch. Refresh the picker catalog on demand, and prevent moving an active special mode to another account.

## 0.5.8

- Add support for DSH 0.3.0-rc.1 while retaining the existing 0.2.2 range.
- Keep the hidden GPT-5.5 compatibility route only where it exists in the bundled Codex catalog. Its absence no longer blocks plugin startup.

## 0.5.7

- Show GPT-6.3 Astra first when available, followed by GPT-6.2 Sol and GPT-6.2 Astra. Keep existing preferences and the Sol / medium initial default.
- Remove GPT-5.5 from the ChatGPT picker and new subagent setup without invalidating existing chats.

## 0.5.6

- Add GPT-6.3 Astra and GPT-5.5 to the picker when the selected account's Codex catalog lists them. Hidden models are not offered.
- Include both routes in the optional subagent setup. Use GPT-6.2 Sol / medium only when no new-chat preference exists. Existing permissions, saved choices and explicit opt-outs are preserved. GPT-6.3 Sol is not listed in the checked Codex catalog.

## 0.5.5

- Recover an expired account token when reading quota, without sending a model request. Distinguish temporary failures from a rejected authorization.
- Use the same picker design in both modes. Activate advanced controls in ChatGPT Link settings before toggling them in the picker.
- Make the state of the picker switches visible and show newly added accounts first in settings, without changing account selection or new-chat defaults.

## 0.5.4

- Apply account changes immediately without changing the model. An unconfirmed GPT model or a busy chat keeps the requested account in preview without rebinding.
- Apply reasoning changes immediately to the active compatible model. Model selection remains explicit.
- Clarify which chats use defaults after sign-in and rename Administrator mode to Advanced mode in all eight languages.
- Add a screenshot manifest for the community Plugin Market.

## 0.5.3

- Add Japanese, Spanish, French, German and Brazilian Portuguese translations for the interface, plugin card and web search provider descriptions. The plugin follows the selected DSH language.
- Add tests for locale registration, translation keys, interpolation variables and packaged descriptions.

## 0.5.2

- Add a model-aware web search setup panel after account sign-in. Show the configured provider and explain that DeepSeek search may use DeepSeek quota even in ChatGPT chats. Switching the profile to Auto requires explicit confirmation; Fetch is unchanged.
- Use separate confirmation labels for enabling Auto and applying subagent settings instead of the account-deletion label.
- Improve the size and contrast of the new-chat defaults and Administrator mode switches.
- Add a picker screenshot and move the optional search setup guide after the sign-in instructions.

## 0.5.1

- Fix false `FORBIDDEN_ORIGIN` errors when selecting a ChatGPT account in the DSH Web UI. DSH still enforces its browser-origin and owner checks before dispatch.
- Let the model picker resize to fit the selected tab instead of keeping the previous tab’s height.
- Rename Developer mode to Administrator mode and remove its local password prompt. This is an interface preference, not a DSH permission; manual resets still require two separate confirmations.

## 0.5.0

- Publish a prebuilt GitHub Release package with a version-independent filename for installation without Git. No runtime changes from preview.11.

## 0.5.0-preview.11

- Point package metadata and installation instructions to the TheSeeker1993 GitHub repository, with GitFlic retained as upstream.
- Document GitHub URL installation and one-click updates in DSH Market. Plugin runtime behavior is unchanged.

## 0.5.0-preview.10

- Simplify the default picker: show quota bars for one account or compact cards for multiple accounts. Mark GPT‑6.2 Sol as recommended.
- Add an optional developer view with a local interface unlock (not an authentication boundary). Manual resets retain two separate confirmations without a password prompt.
- Warm the account-scoped model catalog on client startup, share it across chats in the window, and reserve space for the three catalog-gated models. Admit additional models only with explicit compatible transport metadata.
- Use GPT‑6.2 Sol with low reasoning as the first-use default without overriding saved preferences.

## 0.5.0-preview.9

- Keep the picker open after selecting a model, save supported reasoning levels immediately, and show the original level IDs.
- Reduce flicker during selection and refresh; use a compact switch for new-chat defaults.
- Hide manual limit resets by default behind a display switch. Require a fixed confirmation phrase at the second step; it is not an authentication secret.

## 0.5.0-preview.8

- Added GPT‑6.2 Sol, GPT‑6.2 Astra, and GPT‑6.1 Terra to the existing picker when listed by the selected account’s Codex catalog. No new buttons or panels.
- Catalog failures do not disable the seven existing models or interrupt current chats. The catalog refresh does not start generation or change saved selections.
- GPT‑6.2 Sol was verified in a live chat. Astra and Terra were confirmed in the account catalog; their generation was not tested live.

## 0.5.0-preview.6

- Added the “For new chats” checkbox to persist account/model/reasoning defaults. Initial selection is the first configured account with GPT‑6.1 Sol / low; clearing the checkbox persistently disables initialization.
- Apply defaults only on fresh ordinary agent creation, never resume, forks, clear/compact or subagents. No automatic fallback for an unavailable saved account; existing bindings stay intact.
- Separate metadata domain and authenticated CSRF-protected endpoint; account credentials, busy/lease rules and global deployment defaults remain unchanged.
- Validation: 165 synthetic tests and both installed-runtime smoke scripts passed; whitespace/packaging checks passed. No real inference or visual verification performed.

## 0.5.0-preview.5

- Integrated model-aware search in the main bundle: explicitly choose **Settings → Web Search → Auto: ChatGPT / DeepSeek** (`model-aware-search`), or standalone **ChatGPT (session account)** (`chatgpt-session-search`). Loading never selects a provider or changes settings; no administrative setup tool is mounted. Fetch is unchanged.
- GPT hosted search uses shared native OAuth/accounts/leases, fixed `gpt-6.1-sol` with low reasoning and no chat history. Session routes use the bound account; legacy `openai-codex` always uses `legacy`, irrespective of the session selector. Real hosted-search citations are required.
- GPT search consumes ChatGPT allowance; exact cost is unmeasured, and no free/unlimited claim is made. Other model routes retain native DeepSeek settings and billing. Missing routes and failures do not trigger account/backend fallback. Select native DeepSeek to disable Auto without deleting credentials or bindings.
- Hardened GPT lease lifetime across native auth/abort races by tracking credential operations before release. Sanitized delegated DeepSeek errors and abort active operations on unload.
- Preserved the existing account UI and explicit subagent-model setup/permission flow, authorship and licenses.

Validation: Host DSH 0.2.2-rc.3 APIs inspected. Full synthetic suite: 143 passed, 0 failed/skipped; both installed-runtime smoke scripts passed on Electron 44.7.0, including real native Models with synthetic noncooperative OAuth refresh. No network or profile-secret access. Whitespace and dry-run packaging checks passed. No live paid-search test or visual verification of this integration; the ZIP author's earlier results are not a validation of this build.

## 0.4.1

- Animated card fill height now represents remaining quota, from the bottom up.
- Uses the primary weekly window when available, otherwise the first primary window.
- Unknown quota is not shown as a full card; stale data is dimmed and marked approximately.
- Fill and numeric caption use the same clamped remaining percentage. Hover changes animation energy, not fill height.
- Reduced-motion disables the fill-height transition.

## 0.4.0

- Integrated Fan Cards account picker into the main plugin (no UI companion required).
- Added full-card SmoothUI-inspired gradient mesh with independent phase, direction and base speed per account.
- Hover/focus smoothly accelerates playback to 2.8× without restarting animation; leaving settles it back.
- Fixed a loop seam by using a 720-degree/66.667-second master cycle, preserving angular speed of the reference.
- Added reduced-motion transition suppression, cancellation of pending spring frames, animation-handle caching, ResizeObserver-only sizing and pause for hidden/offscreen cards.
- Preserved account preview vs applied selection, separate credentials, quotas and model routing.
- Included SmoothUI MIT notice and source attribution.

Validation: JavaScript syntax, existing 67 tests, installed-runtime synthetic integration smoke and package contents. Authenticated live browser inspection was unavailable (DSH browser-auth screen), so visual contrast, narrow-screen overlap and GPU performance are not certified by these checks.

If the local `@local/dsh-chatgpt-fan-ui` preview is installed, disable it after updating to 0.4.0 so the main plugin owns the interface. The preview holds no credentials and can be removed independently.
