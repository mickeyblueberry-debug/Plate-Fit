# Plate Fit

Can the part go on the plate? The long side alone can mislead a print assistant. On a 180 × 180 mm plate, leave 2 mm at each edge and allow another 2 mm for a round brim. A 210 × 28 mm bar fits at 45° with 3.71 mm of total slack on each axis. A 210 × 40 mm bar fails at every angle, despite being shorter than the diagonal.

Open **Plate-Fit.html** offline to try four presets or edit the dimensions. All examples are synthetic. English and Spanish reference notes are in **notes/**. No printer connection or hosted service is used.

## Reproduce the evidence

Use Node.js 24 and npm from this folder. Install the pinned packages once. Tests and live local queries can then run offline.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run demo
```

- **npm test** checks six decisions, nine invalid inputs, 1,000 deterministic cases against a four-vertex sweep in 0.1° steps, and invariance under axis swaps. It replays the three saved bundles, checks the exact verify and cite outputs, checks the decision links and flips one byte in a temporary copy to test rejection.
- **npm run demo** mounts the supplied V5 bytes under a read-only policy in @knolo/mcp. It queries each rule over stdio, checks that the expected source is returned, exports caller-redacted receipts, verifies and cites them, and writes fresh decisions to .work/live/. Fresh receipts have new identifiers and hashes.
- **npm run rebuild** independently builds from the three notes in .work/build/ with all private scopes disabled. New builds may have different pins. Use the original image with the original receipts.

For a manual check run the local CLI after installation.

```sh
npx --offline knolo receipt verify proof/rotation.json --pack image/files.v5
npx --offline knolo receipt cite proof/rotation.json --pack image/files.v5
```

## Interpretation

The pack covers a solid rectangle or disk on an unobstructed rectangular bed, with an isotropic allowance per side. The angle maximizes the smaller of the two total clearances. A bounding box can establish a fit but its failure leaves the actual outline unresolved. Contact within 0.0000001 mm is flagged for review. The solver requires explicit units and rejects invalid dimensions. Check Z clearance, excluded areas, toolpaths and tolerances in the slicer.

Each entry in proof/decisions.json names the bundles for the rules it uses. A receipt checks the integrity of a rule query. Geometry is checked separately in test.js. Neither check guarantees a successful print.

## Provenance

Original notes, reference solver, examples, browser demo, automation and tests generated and run by OpenAI Codex (GPT-6). No personal records or third-party models are included. Apache-2.0 for the original material. Dependencies retain their own licenses. The public image was built using @knolo/box 0.1.2 and queried using @knolo/mcp 0.2.4, with receipt operations by @knolo/cli 6.2.11.

## Image pin

```json
{
  "sha256": "78328cd00ebc80ac08d800f0b2e2743b4db6c8dd5f6b36a9f483fbd3ff587dd1",
  "stateRoot": "sha256-c5c00cc69cff689d2196057cfb9e8c04d59496a51d06aea04c1309b4ee6fae6b"
}
```
