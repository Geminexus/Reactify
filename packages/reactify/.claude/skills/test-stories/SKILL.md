---
name: test-stories
description: Run the Storybook story tests of a project, with their accessibility checks.
---

<!-- Skill oficial do Storybook 11 (storybookjs/skills v11.0.0), adaptada ao kit: nada roda no host, todo comando passa pelo `make` da raiz. Ver packages/ui-kit/AGENTS.md. -->

Storybook 11 is installed in this kit (`packages/ui-kit/.storybook`). Nothing runs on the host: run every Storybook command through `make`, from the repository root.

Run `make kit:skills ARGS="test-stories"` in a command of its own, without `head` or `tail`, and read its output: how to use the command that runs the story tests.

The output writes that command as `npx storybook tools test run <args>`. Run it as `make kit:tools ARGS="test run <args>"` instead, with file arguments relative to `packages/ui-kit` (for example `make kit:tools ARGS="test run src/components/actions/button --changed"`). It runs in a container that has Chromium.

That command is the quick check while you work. Before you finish, run the whole suite with `make kit:test-stories`: every story in the light and the dark theme.
