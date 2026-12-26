export function usage(): string {
  return `Agent Toolkit installer

Usage:
  bash setup-agent-toolkit.sh [options]
  npx -y @ranimontagna/agent-toolkit [options]
  agent-toolkit ariadne <command>

Tools:
  --all                 Install the default tools without the menu
                        (not Superpowers, GSD or Agent Browser)
  --rtk-only            Install only RTK
  --caveman-only        Install only Caveman
  --superpowers-only    Install only Superpowers (opt-in)
  --graphify-only       Install only Graphify
  --gsd-only            Install only GSD (opt-in; add --local for one project)
  --improve-only        Install only shadcn Improve
  --agent-browser-only  Install only Agent Browser (opt-in)
  --frontend-skills-only Install only third-party frontend skills
  --planning-skills-only Install only third-party planning skills
  --research-skills-only Install only third-party research and scraping skills
  --skills-only         Install only Custom Skills
  --no-rtk              Skip RTK
  --no-caveman          Skip Caveman
  --no-superpowers      Skip Superpowers
  --no-graphify         Skip Graphify
  --no-gsd              Skip GSD
  --no-improve          Skip shadcn Improve
  --no-agent-browser    Skip Agent Browser
  --no-frontend-skills  Skip third-party frontend skills
  --no-planning-skills  Skip third-party planning skills
  --no-research-skills  Skip third-party research and scraping skills
  --no-skills           Skip Custom Skills

Runtimes:
  --all-runtimes        Target Claude Code, Codex CLI, OpenCode, Gemini CLI and Antigravity
  --claude              Target only Claude Code
  --codex               Target only Codex CLI
  --opencode            Target only OpenCode
  --gemini              Target only Gemini CLI
  --antigravity         Target only Antigravity
  --no-claude           Skip Claude Code
  --no-codex            Skip Codex CLI
  --no-opencode         Skip OpenCode
  --no-gemini           Skip Gemini CLI
  --no-antigravity      Skip Antigravity

Install scope:
  --global              Install runtime assets into user config directories
  --local               Install runtime assets into the current project
  --skills-dir DIR      Use another source directory for Custom Skills
  --skills-package NAME Install Custom Skills from a first-level package, repeatable
  --skills-scope SCOPE  Install skills under a relative scope path, repeatable
  --skills-path PATH    Install exact Custom Skill path, repeatable
  --skills-exclude SCOPE Skip skills under a scope or exact path, repeatable
  --skills-list         List discovered Custom Skills and exit

Operations:
  --dry-run             Print the selected install plan without changing files
  --plan-only           Alias for --dry-run
  --doctor, --status    Inspect selected tools and runtimes without installing
  --json                Emit machine-readable output for supported operations
  --uninstall           Remove files recorded in the Agent Toolkit manifest
  --repair              Re-run selected installs and refresh the manifest
  --update-lock         Report newer versions for pinned external sources
  --skills-audit        Validate bundled Custom Skills metadata and links

Other:
  --install-missing-clis Install or update selected runtime CLIs
  --allow-mutable-sources Allow explicit mutable package sources like @latest
  --help, -h            Show this help

Environment:
  RTK_INSTALL_DIR       RTK binary install directory
  RTK_GITHUB            RTK release metadata URL (identity-gated)
  CAVEMAN_PACKAGE       Caveman package source
  CAVEMAN_MODE          minimal or all
  GRAPHIFY_PACKAGE      Python package used to install Graphify
  GRAPHIFY_INSTALLER    uv or pipx
  GSD_PACKAGE           GSD package source
  AGENT_BROWSER_PACKAGE Agent Browser package source
  SKILLS_CLI_PACKAGE    npm package used for third-party skill installs
  GSD_SCOPE             global or local
  TOOLS_LOCK_PATH       External tool provenance lock path (requires --allow-mutable-sources)
  ALLOW_MUTABLE_SOURCES Set to 1 to allow mutable or re-identified source overrides
  AGENT_TOOLKIT_MENU    Set to plain to force the line-based interactive menu
  CUSTOM_SKILLS_DIR     Source directory for custom skills
  SKILLS_PACKAGE        Comma-separated first-level skill package filters
  SKILLS_SCOPE          Comma-separated skill scope filters
  SKILLS_PATH           Comma-separated exact skill path filters
  SKILLS_EXCLUDE        Comma-separated skill scopes or paths to skip
  ANTIGRAVITY_INSTALL_SCRIPT Official Antigravity CLI install script URL
  ANTIGRAVITY_SKILLS_DIR Global Antigravity skills directory
  ANTIGRAVITY_LEGACY_SKILLS_DIR Legacy Antigravity skills mirror directory
  CLAUDE_CLI_PACKAGE    npm package used to install Claude Code CLI
  CODEX_CLI_PACKAGE     npm package used to install Codex CLI
  OPENCODE_CLI_PACKAGE  npm package used to install OpenCode CLI
  GEMINI_CLI_PACKAGE    npm package used to install Gemini CLI`;
}
