# Starting an Instrument card from this template

This repository is everything an Instrument card's repository needs that is not the
card: the build, the release workflow, the Marketplace validation, CI with a coverage
threshold, the shared files, the demo page, and the contributor files. It also holds a
small working card, `instrument-example-card`, so that everything here runs and is
tested.

It is not installable from the Marketplace itself: it has no release, and its
validation, release and shared-file workflows skip themselves in this repository.

## Start a card

1. Create the new repository from this one ("Use this template"), **private**, named
   after the card: `instrument-<word>-card`. The Marketplace installs one file named
   after the repository, so the repository, the package, the built file and the card's
   tag all share that name.
2. Before the first commit, set the commit email the project uses, and check it:

   ```bash
   git log --format='%ae %ce'
   ```

3. Replace the names, everywhere but `node_modules`:

   | Replace | With |
   |---|---|
   | `instrument-example-card` | `instrument-<word>-card` |
   | `Instrument Example Card` | `Instrument <Word> Card` |
   | `Instrument Example` | `Instrument <Word>` |

   Leave every `instrument-card-template` as it is: those name this repository, where
   the shared files come from.
4. Put the card's code in `src/card/`, in place of the example. Two exports are part of
   the contract, because `test/repo.test.ts` reads them:
   - `TAG` from `src/card/config.ts`: the card's tag, equal to the package's name;
   - `SCHEMA` from `src/card/editor.ts`: the visual editor's fields, each of which the
     README must mention.

   `src/index.ts` imports the element. A repository with two cards imports both.
5. In `src/shared/`, keep the files the card uses and delete the rest, then remove the
   deleted ones from `shared.lock.json`. Do not edit the files that stay.
6. Write the card's words into the files that are the card's: `README.md` (drop the
   comment at its top), `CHANGELOG.md`, the first paragraph of `SECURITY.md`, the file
   table and the stylesheet rules in `CONTRIBUTING.md`, the issue form in
   `.github/ISSUE_TEMPLATE/bug.yml`, `package.json` (description) and `hacs.json`
   (display name and minimum Home Assistant version).
7. Put the card's own made-up entities and configs into `demo/index.html`, and take the
   README's screenshots from that page (`?scheme=dark&still&shot`). Look at every image
   before committing it.
8. Measure coverage with `npm run coverage`, then set the three thresholds in the
   `coverage` script in `package.json`: each measured figure rounded down, less 2.
9. Delete this file.
10. `npm run check` must pass. Then the first commit, and the repository's settings and
    rules.

## What belongs to the template, and what to the card

| Path | Whose |
|---|---|
| `src/card/`, `src/index.ts` | The card's |
| `src/shared/` | The template's. Copies: keep the ones the card uses |
| `scripts/` | The template's |
| `test/repo.test.ts` | The template's |
| `.github/workflows/`, `CODEOWNERS`, `dependabot.yml`, the pull request template | The template's |
| `.github/ISSUE_TEMPLATE/` | The template's layout; the bug form's fields are the card's |
| `demo/index.html` | The template's page; the card's entities and configs |
| `assets/` | The card's screenshots |
| `README.md`, `CHANGELOG.md`, `SECURITY.md`, `CONTRIBUTING.md` | The template's layout; the card's words |
| `package.json`, `hacs.json` | The card's name, description, thresholds and minimum version |
| `LICENSE`, `CODE_OF_CONDUCT.md`, `biome.json`, `tsconfig.json`, `.gitignore` | The template's |

## Changing the template

A change to a shared file or to the tooling is a pull request here. Each card then
takes it: `npm run sync:shared` for the shared files, and by hand for the rest. A card
checks its shared files against this repository once a week.

## Publishing the demo

The demo workflow runs only when the repository variable `PUBLISH_DEMO` is `true`. Turn
Pages on first (Settings → Pages → Source: GitHub Actions), then set the variable.
