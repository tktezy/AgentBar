## ADDED Requirements

### Requirement: Independent active session indicators
The app SHALL display one icon per client with at least one thinking, tool-running or approval-pending session. Each menu SHALL list only that client's active sessions.

#### Scenario: Both clients work
- **WHEN** Claude Code and Codex start turns in the same project
- **THEN** two distinct icons appear with separate menus

#### Scenario: One client stops
- **WHEN** the final Claude turn ends while Codex waits for approval
- **THEN** only the Codex icon remains visible

#### Scenario: No work
- **WHEN** every turn has finished or been interrupted
- **THEN** both icons are hidden even if the applications remain open

### Requirement: Optional Codex integration
The installer SHALL preserve existing user hooks and avoid duplicate registrations.

#### Scenario: Repeated setup
- **WHEN** a user enables the integration twice and then removes it
- **THEN** existing third-party handlers remain intact and no status bar handler remains
