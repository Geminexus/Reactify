---
name: component-docs
description: Run this skill yourself when the user asks about a component's props, API, or usage. It looks up the components of a project with Storybook, with their props and usage examples as Storybook documents them, to answer such a question or to reuse existing components instead of building duplicates.
---

<!-- Skill oficial do Storybook 11 (storybookjs/skills v11.0.0), adaptada ao kit: nada roda no host, todo comando passa pelo `make` da raiz. Ver packages/ui-kit/AGENTS.md. -->

Storybook 11 is installed in this kit (`packages/ui-kit/.storybook`). Nothing runs on the host: run every Storybook command through `make`, from the repository root.

Run `make kit:skills ARGS="component-docs"` in a command of its own before you read any component's source, and follow its output: it lists the commands that show this kit's components, props, and usage examples, and when to use them.

The output writes those commands as `npx storybook tools <args>`. Run each one as `make kit:tools ARGS="<args>"` instead (for example `make kit:tools ARGS="docs show --id ações-button"`). Read the whole output, without `head` or `tail`.
