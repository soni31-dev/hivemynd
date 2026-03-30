#!/usr/bin/env bash
set -euo pipefail

# Bash 3.2 compatibility — avoid ${var,,} and ${var^^}
to_lower() { echo "$1" | tr '[:upper:]' '[:lower:]'; }

# HiveMynd Installer
# Installs HiveMynd framework into the current project directory.

HIVEMYND_VERSION="1.0.0"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Parse flags and positional args
DRY_RUN=false
VERIFY_MODE=false
POSITIONAL_ARGS=()
for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY_RUN=true ;;
    --verify) VERIFY_MODE=true ;;
    *) POSITIONAL_ARGS+=("$arg") ;;
  esac
done
TARGET_DIR="${POSITIONAL_ARGS[0]:-$(pwd)}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m' # No Color

# ---------------------------------------------------------------------------
# Safe wrappers (dry-run aware)
# ---------------------------------------------------------------------------

safe_cp() {
  if [[ "$DRY_RUN" == true ]]; then
    echo "  [dry-run] Would copy: $1 → $2"
  else
    cp "$@" || { print_error "Failed to copy: $1"; return 1; }
  fi
}

safe_mkdir() {
  if [[ "$DRY_RUN" == true ]]; then
    echo "  [dry-run] Would create: $1"
  else
    mkdir -p "$1" || { print_error "Failed to create directory: $1"; return 1; }
  fi
}

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

print_header() {
  echo ""
  echo -e "${BOLD}${CYAN}================================================${NC}"
  echo -e "${BOLD}${CYAN}  HiveMynd v${HIVEMYND_VERSION} Installer${NC}"
  echo -e "${BOLD}${CYAN}  Unified AI Development Framework${NC}"
  echo -e "${BOLD}${CYAN}================================================${NC}"
  echo ""
}

print_step() {
  echo -e "${BOLD}${BLUE}[$1/$TOTAL_STEPS]${NC} $2"
}

print_success() {
  echo -e "  ${GREEN}✓${NC} $1"
}

print_warning() {
  echo -e "  ${YELLOW}!${NC} $1"
}

print_error() {
  echo -e "  ${RED}✗${NC} $1"
}

prompt_choice() {
  local prompt="$1"
  local default="$2"
  local result

  echo -ne "${prompt} [${default}]: "
  read -r result
  echo "${result:-$default}"
}

prompt_yes_no() {
  local prompt="$1"
  local default="${2:-y}"
  local result

  echo -ne "${prompt} [${default}]: "
  read -r result
  result="${result:-$default}"
  local lower
  lower=$(to_lower "$result")
  [[ "$lower" == "y" || "$lower" == "yes" ]]
}

prompt_multi_select() {
  local prompt="$1"
  shift
  local options=("$@")
  local selected=()

  echo -e "${prompt}"
  for i in "${!options[@]}"; do
    echo -e "  ${BOLD}$((i + 1))${NC}) ${options[$i]}"
  done
  echo -ne "Enter numbers separated by spaces (or 'all'): "
  read -r choices

  local choices_lower
  choices_lower=$(to_lower "$choices")
  if [[ "$choices_lower" == "all" ]]; then
    selected=("${options[@]}")
  else
    for choice in $choices; do
      if [[ "$choice" =~ ^[0-9]+$ ]] && (( choice >= 1 && choice <= ${#options[@]} )); then
        selected+=("${options[$((choice - 1))]}")
      fi
    done
  fi

  echo "${selected[@]}"
}

TOTAL_STEPS=5

# ---------------------------------------------------------------------------
# Verify Installation
# ---------------------------------------------------------------------------

verify_installation() {
  local target="${1:-$(pwd)}"
  local issues=0

  echo "Verifying HiveMynd installation at: $target"
  echo ""

  # Check config directory
  for mod in core lifecycle quickflow harness; do
    if [[ -f "$target/_hivemynd/$mod/config.yaml" ]]; then
      print_success "Config: _hivemynd/$mod/config.yaml"
    else
      print_error "Missing: _hivemynd/$mod/config.yaml"
      issues=$((issues + 1))
    fi
  done

  # Check module sources
  for mod in core lifecycle quickflow harness; do
    if [[ -d "$target/_hivemynd/$mod/src" ]]; then
      local count=$(find "$target/_hivemynd/$mod/src" -type f | wc -l | tr -d ' ')
      print_success "Module: $mod ($count files)"
    else
      print_error "Missing: _hivemynd/$mod/src/"
      issues=$((issues + 1))
    fi
  done

  # Check hook scripts
  if [[ -d "$target/scripts/hooks" ]]; then
    local hcount=$(ls "$target/scripts/hooks/" 2>/dev/null | wc -l | tr -d ' ')
    print_success "Hooks: $hcount scripts"
  else
    print_error "Missing: scripts/hooks/"
    issues=$((issues + 1))
  fi

  # Check platform files
  for f in AGENTS.md CLAUDE.md; do
    if [[ -f "$target/$f" ]]; then
      print_success "Platform: $f"
    else
      print_warning "Missing: $f"
    fi
  done

  echo ""
  if [[ $issues -eq 0 ]]; then
    echo "Installation verified: no issues found."
  else
    echo "Installation has $issues issue(s)."
    exit 1
  fi
}

# ---------------------------------------------------------------------------
# Step 1: Detect Platform
# ---------------------------------------------------------------------------

detect_platform() {
  print_step 1 "Detecting AI development platform..."

  local detected=""

  # Auto-detect based on existing files
  if [[ -f "${TARGET_DIR}/.claude/settings.json" ]] || [[ -f "${TARGET_DIR}/CLAUDE.md" ]]; then
    detected="claude-code"
  elif [[ -f "${TARGET_DIR}/.cursorrules" ]] || [[ -d "${TARGET_DIR}/.cursor" ]]; then
    detected="cursor"
  elif [[ -f "${TARGET_DIR}/.codex" ]]; then
    detected="codex"
  fi

  if [[ -n "$detected" ]]; then
    echo -e "  Detected: ${BOLD}${detected}${NC}"
    if prompt_yes_no "  Use detected platform?"; then
      PLATFORM="$detected"
      print_success "Platform: ${PLATFORM}"
      return
    fi
  fi

  echo ""
  echo "  Select your AI development platform:"
  echo -e "    ${BOLD}1${NC}) claude-code   (Claude Code / Claude CLI)"
  echo -e "    ${BOLD}2${NC}) cursor        (Cursor IDE)"
  echo -e "    ${BOLD}3${NC}) codex         (OpenAI Codex CLI)"
  echo -e "    ${BOLD}4${NC}) gemini        (Google Gemini)"
  echo -e "    ${BOLD}5${NC}) chatgpt       (ChatGPT)"
  echo -e "    ${BOLD}6${NC}) opencode      (OpenCode)"
  echo -ne "  Selection [1]: "
  read -r platform_choice

  case "${platform_choice:-1}" in
    1) PLATFORM="claude-code" ;;
    2) PLATFORM="cursor" ;;
    3) PLATFORM="codex" ;;
    4) PLATFORM="gemini" ;;
    5) PLATFORM="chatgpt" ;;
    6) PLATFORM="opencode" ;;
    *) PLATFORM="claude-code" ;;
  esac

  print_success "Platform: ${PLATFORM}"
}

# ---------------------------------------------------------------------------
# Step 2: Select Modules
# ---------------------------------------------------------------------------

select_modules() {
  print_step 2 "Selecting modules to install..."

  echo ""
  echo "  Available modules:"
  echo -e "    ${BOLD}1${NC}) core       - Persona agents, task subagents, core skills ${YELLOW}(required)${NC}"
  echo -e "    ${BOLD}2${NC}) lifecycle  - 4-phase agile workflow (Analysis → Planning → Solutioning → Implementation)"
  echo -e "    ${BOLD}3${NC}) quickflow  - Rapid development workflows"
  echo -e "    ${BOLD}4${NC}) harness    - Coding skills, commands, rules, hooks"
  echo -ne "  Enter numbers separated by spaces, or 'all' [all]: "
  read -r module_choices

  module_choices="${module_choices:-all}"

  MODULES=("core")  # Core is always included

  local mc_lower
  mc_lower=$(to_lower "$module_choices")
  if [[ "$mc_lower" == "all" ]]; then
    MODULES=("core" "lifecycle" "quickflow" "harness")
  else
    for choice in $module_choices; do
      case "$choice" in
        1) ;;  # core already included
        2) MODULES+=("lifecycle") ;;
        3) MODULES+=("quickflow") ;;
        4) MODULES+=("harness") ;;
      esac
    done
  fi

  # Deduplicate
  MODULES=($(echo "${MODULES[@]}" | tr ' ' '\n' | sort -u | tr '\n' ' '))

  echo ""
  for mod in "${MODULES[@]}"; do
    print_success "Module: ${mod}"
  done
}

# ---------------------------------------------------------------------------
# Step 3: Select Languages (if harness module selected)
# ---------------------------------------------------------------------------

select_languages() {
  LANGUAGES=()

  # Only ask if harness module is selected
  local has_harness=false
  for mod in "${MODULES[@]}"; do
    [[ "$mod" == "harness" ]] && has_harness=true
  done

  if [[ "$has_harness" == false ]]; then
    return
  fi

  print_step 3 "Selecting language-specific rules and hooks..."

  echo ""
  echo "  Available languages:"
  echo -e "    ${BOLD}1${NC})  TypeScript/JavaScript"
  echo -e "    ${BOLD}2${NC})  Python"
  echo -e "    ${BOLD}3${NC})  Go"
  echo -e "    ${BOLD}4${NC})  Kotlin"
  echo -e "    ${BOLD}5${NC})  Swift"
  echo -e "    ${BOLD}6${NC})  PHP"
  echo -e "    ${BOLD}7${NC})  Perl"
  echo -e "    ${BOLD}8${NC})  Java"
  echo -e "    ${BOLD}9${NC})  C++"
  echo -ne "  Enter numbers separated by spaces [1]: "
  read -r lang_choices

  lang_choices="${lang_choices:-1}"

  for choice in $lang_choices; do
    case "$choice" in
      1) LANGUAGES+=("typescript") ;;
      2) LANGUAGES+=("python") ;;
      3) LANGUAGES+=("go") ;;
      4) LANGUAGES+=("kotlin") ;;
      5) LANGUAGES+=("swift") ;;
      6) LANGUAGES+=("php") ;;
      7) LANGUAGES+=("perl") ;;
      8) LANGUAGES+=("java") ;;
      9) LANGUAGES+=("cpp") ;;
    esac
  done

  if [[ ${#LANGUAGES[@]} -eq 0 ]]; then
    LANGUAGES=("typescript")
  fi

  echo ""
  for lang in "${LANGUAGES[@]}"; do
    print_success "Language: ${lang}"
  done
}

# ---------------------------------------------------------------------------
# Step 4: Install Files
# ---------------------------------------------------------------------------

install_files() {
  local step_num=4
  [[ ! " ${MODULES[*]} " =~ " harness " ]] && step_num=3
  print_step $step_num "Installing HiveMynd files..."

  # Create _hivemynd config directory
  echo ""
  echo "  Creating configuration directory..."
  safe_mkdir "${TARGET_DIR}/_hivemynd"

  for mod in "${MODULES[@]}"; do
    safe_mkdir "${TARGET_DIR}/_hivemynd/${mod}"

    # Copy module config template if it exists
    if [[ -f "${SCRIPT_DIR}/src/${mod}/module.yaml" ]]; then
      # Generate default config.yaml for each module
      generate_config "${mod}"
      print_success "Config: _hivemynd/${mod}/config.yaml"
    fi
  done

  # Create project-knowledge directory
  safe_mkdir "${TARGET_DIR}/_hivemynd/project-knowledge"
  print_success "Dir: _hivemynd/project-knowledge/"

  # Copy module source files
  echo ""
  echo "  Copying module files..."

  for mod in "${MODULES[@]}"; do
    if [[ -d "${SCRIPT_DIR}/src/${mod}" ]]; then
      # Copy the entire module directory
      if [[ "$DRY_RUN" == true ]]; then
        echo "  [dry-run] Would copy: ${SCRIPT_DIR}/src/${mod} → ${TARGET_DIR}/_hivemynd/${mod}/src"
      else
        cp -r "${SCRIPT_DIR}/src/${mod}" "${TARGET_DIR}/_hivemynd/${mod}/src" || { print_error "Failed to copy module: ${mod}"; }
      fi
      print_success "Module: ${mod}"
    fi
  done

  # Copy utility components (always needed)
  if [[ -d "${SCRIPT_DIR}/src/utility" ]]; then
    safe_mkdir "${TARGET_DIR}/_hivemynd/utility"
    if [[ "$DRY_RUN" == true ]]; then
      echo "  [dry-run] Would copy: ${SCRIPT_DIR}/src/utility/* → ${TARGET_DIR}/_hivemynd/utility/"
    else
      cp -r "${SCRIPT_DIR}/src/utility/"* "${TARGET_DIR}/_hivemynd/utility/" || { print_error "Failed to copy utility components"; }
    fi
    print_success "Utility: agent-components"
  fi

  # Copy hook scripts (referenced by hooks.json via ${CLAUDE_PLUGIN_ROOT})
  if [[ -d "${SCRIPT_DIR}/scripts/hooks" ]]; then
    echo ""
    echo "  Installing hook scripts..."
    safe_mkdir "${TARGET_DIR}/scripts/hooks"
    for hook_file in "${SCRIPT_DIR}/scripts/hooks/"*; do
      if [[ -f "$hook_file" ]]; then
        safe_cp "$hook_file" "${TARGET_DIR}/scripts/hooks/"
      fi
    done
    # Make shell scripts executable
    if [[ "$DRY_RUN" != true ]]; then
      chmod +x "${TARGET_DIR}/scripts/hooks/"*.sh 2>/dev/null || true
    fi
    if [[ "$DRY_RUN" != true ]]; then
      local hook_count
      hook_count=$(ls "${TARGET_DIR}/scripts/hooks/" 2>/dev/null | wc -l | tr -d ' ')
      print_success "Hook scripts: ${hook_count} files"
    else
      print_success "Hook scripts: [dry-run]"
    fi
  fi

  # Install language-specific rules and hooks
  if [[ ${#LANGUAGES[@]} -gt 0 ]]; then
    echo ""
    echo "  Installing language-specific files..."
    for lang in "${LANGUAGES[@]}"; do
      if [[ -d "${SCRIPT_DIR}/src/harness/rules/${lang}" ]]; then
        safe_mkdir "${TARGET_DIR}/_hivemynd/harness/rules/${lang}"
        if [[ "$DRY_RUN" == true ]]; then
          echo "  [dry-run] Would copy: ${SCRIPT_DIR}/src/harness/rules/${lang}/* → ${TARGET_DIR}/_hivemynd/harness/rules/${lang}/"
        else
          cp -r "${SCRIPT_DIR}/src/harness/rules/${lang}/"* "${TARGET_DIR}/_hivemynd/harness/rules/${lang}/" || { print_error "Failed to copy rules for: ${lang}"; }
        fi
        print_success "Rules: ${lang}"
      fi
      if [[ -d "${SCRIPT_DIR}/src/harness/hooks/${lang}" ]]; then
        safe_mkdir "${TARGET_DIR}/_hivemynd/harness/hooks/${lang}"
        if [[ "$DRY_RUN" == true ]]; then
          echo "  [dry-run] Would copy: ${SCRIPT_DIR}/src/harness/hooks/${lang}/* → ${TARGET_DIR}/_hivemynd/harness/hooks/${lang}/"
        else
          cp -r "${SCRIPT_DIR}/src/harness/hooks/${lang}/"* "${TARGET_DIR}/_hivemynd/harness/hooks/${lang}/" || { print_error "Failed to copy hooks for: ${lang}"; }
        fi
        print_success "Hooks: ${lang}"
      fi
    done
  fi

  # Install platform-specific files
  echo ""
  echo "  Installing platform configuration..."
  install_platform_files
}

# ---------------------------------------------------------------------------
# Generate module config.yaml
# ---------------------------------------------------------------------------

generate_config() {
  local mod="$1"
  local config_file="${TARGET_DIR}/_hivemynd/${mod}/config.yaml"

  if [[ "$DRY_RUN" == true ]]; then
    echo "  [dry-run] Would generate: ${config_file}"
    return
  fi

  case "$mod" in
    core)
      cat > "$config_file" << 'YAML'
# HiveMynd Core Configuration
user_name: "User"
communication_language: "English"
document_output_language: "English"
user_skill_level: "intermediate"
YAML
      ;;
    lifecycle)
      cat > "$config_file" << 'YAML'
# HiveMynd Lifecycle Configuration
output_folder: "docs"
planning_artifacts: "docs/planning"
YAML
      ;;
    quickflow)
      cat > "$config_file" << 'YAML'
# HiveMynd QuickFlow Configuration
output_folder: "docs"
YAML
      ;;
    harness)
      local primary_lang="${LANGUAGES[0]:-typescript}"
      cat > "$config_file" << YAML
# HiveMynd Harness Configuration
primary_language: "${primary_lang}"
hook_profile: "standard"
YAML
      ;;
  esac
}

# ---------------------------------------------------------------------------
# Platform-specific installation
# ---------------------------------------------------------------------------

install_platform_files() {
  case "$PLATFORM" in
    claude-code)
      install_claude_code
      ;;
    cursor)
      install_cursor
      ;;
    codex)
      install_codex
      ;;
    gemini)
      install_gemini
      ;;
    chatgpt)
      install_chatgpt
      ;;
    opencode)
      install_opencode
      ;;
  esac
}

install_claude_code() {
  # Copy AGENTS.md to project root
  if [[ -f "${SCRIPT_DIR}/AGENTS.md" ]]; then
    safe_cp "${SCRIPT_DIR}/AGENTS.md" "${TARGET_DIR}/AGENTS.md"
    print_success "Platform: AGENTS.md"
  fi

  # Copy platform-specific files
  if [[ -d "${SCRIPT_DIR}/platforms/claude-code" ]]; then
    for f in "${SCRIPT_DIR}/platforms/claude-code/"*; do
      if [[ -f "$f" ]]; then
        safe_cp "$f" "${TARGET_DIR}/$(basename "$f")"
      fi
    done
  fi

  # Create or append to CLAUDE.md
  if [[ ! -f "${TARGET_DIR}/CLAUDE.md" ]]; then
    if [[ -f "${SCRIPT_DIR}/examples/CLAUDE.md" ]]; then
      safe_cp "${SCRIPT_DIR}/examples/CLAUDE.md" "${TARGET_DIR}/CLAUDE.md"
      print_success "Platform: CLAUDE.md (created from example)"
    fi
  else
    print_warning "Platform: CLAUDE.md already exists (not overwritten)"
  fi

  # Create .claude directory if needed
  safe_mkdir "${TARGET_DIR}/.claude"
  print_success "Platform: .claude/ directory"
}

install_cursor() {
  # Generate .cursorrules from AGENTS.md content
  if [[ -f "${SCRIPT_DIR}/platforms/cursor/.cursorrules" ]]; then
    safe_cp "${SCRIPT_DIR}/platforms/cursor/.cursorrules" "${TARGET_DIR}/.cursorrules"
  elif [[ -f "${SCRIPT_DIR}/AGENTS.md" ]]; then
    safe_cp "${SCRIPT_DIR}/AGENTS.md" "${TARGET_DIR}/.cursorrules"
  fi
  print_success "Platform: .cursorrules"

  safe_mkdir "${TARGET_DIR}/.cursor"
  print_success "Platform: .cursor/ directory"
}

install_codex() {
  if [[ -f "${SCRIPT_DIR}/AGENTS.md" ]]; then
    safe_cp "${SCRIPT_DIR}/AGENTS.md" "${TARGET_DIR}/AGENTS.md"
    print_success "Platform: AGENTS.md"
  fi

  if [[ -d "${SCRIPT_DIR}/platforms/codex" ]]; then
    for f in "${SCRIPT_DIR}/platforms/codex/"*; do
      if [[ -f "$f" ]]; then
        safe_cp "$f" "${TARGET_DIR}/$(basename "$f")"
      fi
    done
  fi
  print_success "Platform: codex configuration"
}

install_gemini() {
  if [[ -d "${SCRIPT_DIR}/platforms/gemini" ]]; then
    for f in "${SCRIPT_DIR}/platforms/gemini/"*; do
      if [[ -f "$f" ]]; then
        safe_cp "$f" "${TARGET_DIR}/$(basename "$f")"
      fi
    done
  fi
  print_success "Platform: gemini configuration"
}

install_chatgpt() {
  if [[ -d "${SCRIPT_DIR}/platforms/chatgpt" ]]; then
    for f in "${SCRIPT_DIR}/platforms/chatgpt/"*; do
      if [[ -f "$f" ]]; then
        safe_cp "$f" "${TARGET_DIR}/$(basename "$f")"
      fi
    done
  fi
  print_success "Platform: chatgpt configuration"
}

install_opencode() {
  if [[ -d "${SCRIPT_DIR}/platforms/opencode" ]]; then
    for f in "${SCRIPT_DIR}/platforms/opencode/"*; do
      if [[ -f "$f" ]]; then
        safe_cp "$f" "${TARGET_DIR}/$(basename "$f")"
      fi
    done
  fi
  print_success "Platform: opencode configuration"
}

# ---------------------------------------------------------------------------
# Step 5: Summary
# ---------------------------------------------------------------------------

print_summary() {
  local step_num=$TOTAL_STEPS
  print_step $step_num "Installation complete!"

  echo ""
  echo -e "${BOLD}${GREEN}================================================${NC}"
  if [[ "$DRY_RUN" == true ]]; then
    echo -e "${BOLD}${GREEN}  HiveMynd v${HIVEMYND_VERSION} dry-run complete!${NC}"
  else
    echo -e "${BOLD}${GREEN}  HiveMynd v${HIVEMYND_VERSION} installed successfully!${NC}"
  fi
  echo -e "${BOLD}${GREEN}================================================${NC}"
  echo ""
  echo -e "  ${BOLD}Platform:${NC}  ${PLATFORM}"
  echo -e "  ${BOLD}Modules:${NC}   ${MODULES[*]}"
  if [[ ${#LANGUAGES[@]} -gt 0 ]]; then
    echo -e "  ${BOLD}Languages:${NC} ${LANGUAGES[*]}"
  fi
  echo -e "  ${BOLD}Config:${NC}    ${TARGET_DIR}/_hivemynd/"
  echo ""
  echo -e "  ${BOLD}Next steps:${NC}"
  echo -e "    1. Edit ${CYAN}_hivemynd/core/config.yaml${NC} to set your name and preferences"
  echo -e "    2. Start your AI tool and invoke an agent:"
  echo ""

  case "$PLATFORM" in
    claude-code)
      echo -e "       ${CYAN}Talk to Nova${NC}    -- Chief of Staff, helps you get started"
      echo -e "       ${CYAN}Talk to Mary${NC}    -- Business Analyst for requirements discovery"
      echo -e "       ${CYAN}Talk to Barry${NC}   -- Solo Dev for quick implementation"
      ;;
    cursor)
      echo -e "       Reference agents in .cursorrules by their names"
      ;;
    *)
      echo -e "       Reference the AGENTS.md file to interact with persona agents"
      ;;
  esac

  echo ""
  echo -e "  ${BOLD}Documentation:${NC}"
  echo -e "    README.md        -- Project overview and quick reference"
  echo -e "    AGENTS.md        -- Complete agent roster and standards"
  echo -e "    ARCHITECTURE.md  -- System architecture details"
  echo ""
}

# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

main() {
  if [[ "$VERIFY_MODE" == true ]]; then
    verify_installation "${TARGET_DIR}"
    exit $?
  fi

  print_header

  if [[ "$DRY_RUN" == true ]]; then
    echo -e "  ${YELLOW}DRY-RUN MODE: No files will be modified${NC}"
    echo ""
  fi

  echo -e "  Installing to: ${BOLD}${TARGET_DIR}${NC}"
  echo ""

  detect_platform
  echo ""
  select_modules
  echo ""
  select_languages
  echo ""
  install_files
  echo ""
  print_summary
}

main "$@"
