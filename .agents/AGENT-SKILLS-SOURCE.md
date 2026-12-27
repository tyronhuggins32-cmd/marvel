# Marvel project development skills

This repository vendors the 26 skills from [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills), MIT licensed, at upstream commit `702dac3bb2282d8c88c003acb15070e21331cd08` (release manifest 0.6.21). The upstream license is in AGENT-SKILLS-LICENSE.

The installation is repository-scoped under `.agents/skills/`, which Codex discovers for this project. It does not install a global plugin, register hooks or change other repositories. The upstream scripts are included as optional reference utilities, not executed by installation. Review their dependencies and intended effects before invoking them. Use the relevant skill on demand, not the entire pack in every prompt.

The project-specific execution and quality gates are in the root AGENTS.md. The game build itself is unchanged.
