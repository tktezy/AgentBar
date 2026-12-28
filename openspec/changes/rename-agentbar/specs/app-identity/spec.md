## ADDED Requirements

### Requirement: AgentBar installation
The app SHALL use AgentBar.app, executable AgentBar, identifier com.local.agentbar and local state under ~/.agentbar.

#### Scenario: An event arrives
- **WHEN** a configured client starts a turn
- **THEN** its hooks wake AgentBar and write to that client's state directory

### Requirement: Migration
AgentBar SHALL import existing display preferences once and each installer SHALL replace the prior commands without disturbing third-party hooks.

#### Scenario: Upgrade from Claude Status Bar
- **WHEN** the user launches AgentBar and installs the Codex hooks twice
- **THEN** only one command per supported event points to AgentBar and unrelated commands are preserved
