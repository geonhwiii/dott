# Meeting Notes App

Local-first desktop app for capturing, transcribing, and summarizing internal meetings, with downstream sharing to Jira and Slack.

## Language

**Vault**:
The single local folder the user selects (once at first launch, changeable later in settings) as the root for all app data — the SQLite database and audio files. Modeled after Obsidian's vault concept.
_Avoid_: Workspace, storage folder, data directory

**Meeting**:
A single work session the user records, from start to end. Contains one or more Recording Segments and exactly one Transcript.
_Avoid_: Session, note

**Recording Segment**:
One continuous audio capture within a Meeting, bounded by record-start and pause/stop. A Meeting has multiple segments when the user pauses and resumes recording.
_Avoid_: Recording (ambiguous — could mean the whole Meeting's audio or a single segment), clip

**Transcript**:
The full text of a Meeting, produced by running STT independently on each Recording Segment after recording ends, then concatenating the results in order. Generated in batch, not streamed live.
_Avoid_: Notes (Notes are user-authored; Transcript is machine-generated)

**Summary**:
An LLM-generated synopsis of a Meeting's Transcript. Created automatically once the Transcript is ready; the user can regenerate it on demand, which overwrites the previous Summary (no version history).

**Action Item**:
A discrete task the LLM extracts from a Meeting's Transcript. The user can send an individual Action Item to Jira as an issue; once created, the Action Item stores the resulting Jira issue key (e.g. `PROJ-123`) as proof it's already been ticketed.
_Avoid_: Task (too generic — Action Item specifically means LLM-extracted from a Meeting)

**Folder**:
A user-created, single-level container for organizing Meetings (no nested subfolders). A Meeting belongs to at most one Folder.
_Avoid_: Project, category

**Tag**:
A free-form label a user attaches to a Meeting. A Meeting can have multiple Tags. Distinct from Folder — Tags are for cross-cutting, ad hoc labeling; Folders are the primary single-parent grouping.

**Notes**:
Free-form text a user types themselves against a Meeting, separate from the machine-generated Transcript and Summary.
_Avoid_: Transcript (machine-generated), Comment
