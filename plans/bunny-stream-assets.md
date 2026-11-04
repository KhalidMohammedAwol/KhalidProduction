# Bunny Stream asset inventory (B0)

Status: **missing live data**. The site code is implemented against a disabled
configuration and deterministic test fixtures. Nothing here is production
verified until the owner supplies the values below and the assets finish
processing in Bunny Stream.

## Library

| Field | Value | Status |
| --- | --- | --- |
| Library ID | — | Missing |
| Delivery hostname | — | Missing |
| Playback security | Public + referrer allowlist (assumed) | To confirm |
| Signed playback / token auth | Not supported by current code | Do not enable yet |

## Featured film

| Field | Value | Status |
| --- | --- | --- |
| Local `id` | — | Missing |
| Bunny `videoId` | — | Missing |
| Title | — | Missing |
| Description | — | Optional |
| Duration (s) | — | Missing |
| Width | — | Missing |
| Height | — | Missing |
| Poster URL | — | Missing |
| Preview MP4 URL / bytes | — | Missing |
| Preview WebM URL / bytes | — | Missing |

## Remaining films (one row each)

| # | id | videoId | title | duration | WxH | poster | preview mp4 | preview webm | status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | — | — | — | — | — | — | — | — | Missing |
| 2 | — | — | — | — | — | — | — | — | Missing |
| 3 | — | — | — | — | — | — | — | — | Missing |

## Homepage hero loop (optional)

| Field | Value | Status |
| --- | --- | --- |
| Enabled | false | Unset |
| MP4 URL / bytes | — | Missing |
| WebM URL / bytes | — | Optional |
| Poster URL | — | Missing |
| Width | — | Missing |
| Height | — | Missing |

## Instructions for the owner

Follow `docs/bunny-stream-guide.md`. Fill the two JSON files
(`content/videos.json` and, optionally, `content/home.json`) with the values
above, set `enabled` to `true`, and restart/rebuild. Do not commit Bunny API
keys or signing keys; they are secrets and belong in the Bunny dashboard only.
