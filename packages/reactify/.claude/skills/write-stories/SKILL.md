---
name: write-stories
description: The rules for writing Storybook stories in a project. They cover which states get a story, the imports, play functions, and mocks for network requests and modules.
---

<!-- Skill oficial do Storybook 11 (storybookjs/skills v11.0.0), adaptada ao kit: nada roda no host, todo comando passa pelo `make` da raiz. Ver packages/reactify/AGENTS.md. -->

Storybook 11 is installed in this kit (`packages/reactify/.storybook`). Nothing runs on the host: run every Storybook command through `make`, from the repository root.

Run `make skills ARGS="write-stories"` in a command of its own, without `head` or `tail`, before you write a component or a story, and follow its output: the rules for the stories of this kit, with its imports, `play` functions, and mocks.

The kit's own rules come on top of that output; read `packages/reactify/AGENTS.md` (examples from a generic domain, varied stories, breakpoints documented).
