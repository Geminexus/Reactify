---
name: ui-review
description: Run this skill yourself when the user asks for a review, or to see or be shown components, stories, or their states in Storybook. It creates a Storybook review, a page that shows them rendered, which a list in text does not, with the stories a UI change affects or the components and stories the user asks to see.
---

<!-- Skill oficial do Storybook 11 (storybookjs/skills v11.0.0), adaptada ao kit: nada roda no host, todo comando passa pelo `make` da raiz. Ver packages/ui-kit/AGENTS.md. -->

Storybook 11 is installed in this kit (`packages/ui-kit/.storybook`). Nothing runs on the host: run every Storybook command through `make`, from the repository root.

Run `make kit:skills ARGS="ui-review"` in a command of its own, without `head` or `tail`, and follow its output: how to use the running Storybook dev server, and the commands that find the stories to show, of a change or of the components the user names, and create a review of them.

Adapt the output to this repository:

- It writes the commands as `npx storybook tools <args>`. Run each one as `make kit:tools ARGS="<args>"` instead. Put the JSON of `--input` in single quotes inside the double quotes of `ARGS`, with its own double quotes escaped: `make kit:tools ARGS="review create --input '{\"title\": \"...\", \"description\": \"...\", \"collections\": [...], \"changedFiles\": [...]}'"`. `title`, `description`, `collections` and `changedFiles` are all required. Keep `'`, `$` and backticks out of every value (no Markdown code spans): the host shell interprets them inside the quotes of `ARGS`.
- Absolute file paths go as the container sees them: `/w/packages/ui-kit/...` (for example in `stories find-by-component --componentPaths`).
- When it says to start the dev server, start `make kit:docs` in the background (it serves http://localhost:16006) and leave it running, unless it is already up (`curl -sf http://localhost:16006` answers): a second one fails to bind the port.
- If `review create` points at a Storybook that is not running, delete `packages/ui-kit/node_modules/.cache/storybook-state` and start `make kit:docs` again.

When you create a review, end your final answer with the three lines `review create` prints, unchanged, and mention the review link nowhere else in it.
