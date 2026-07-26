import type { ko } from './ko';

export const en: Record<keyof typeof ko, string> = {
  // Common
  'common.cancel': 'Cancel',
  'common.save': 'Save',
  'common.delete': 'Delete',
  'common.deleting': 'Deleting…',
  'common.create': 'Create',
  'common.rename': 'Rename',
  'common.retry': 'Try again',
  'common.change': 'Change',
  'common.settings': 'Settings',
  'common.optional': '(optional)',
  'common.me': 'Me',

  // Onboarding
  'onboarding.welcome': 'Welcome to Dott',
  'onboarding.subtitle': 'Just a few things before you start.',
  'onboarding.nickname': 'Name',
  'onboarding.nicknamePlaceholder': 'What should we call you?',
  'onboarding.nicknameHint': 'Stored locally only, shown in the sidebar.',
  'onboarding.vault': 'Vault folder',
  'onboarding.chooseFolder': 'Choose folder',
  'onboarding.vaultHint': 'Where your notes and recordings will be stored.',
  'onboarding.openAiKey': 'OpenAI API key',
  'onboarding.openAiKeyHint':
    'Used only for automatic transcription and summaries. Recording and notes work without it, and you can add a key later in settings.',
  'onboarding.start': 'Get started',
  'onboarding.preparing': 'Setting up…',

  // Sidebar
  'sidebar.allMeetings': 'All meetings',
  'sidebar.folders': 'Folders',
  'sidebar.noFolders': 'No folders yet',
  'sidebar.missingKeyNotice': 'Add an OpenAI key to turn on transcription and summaries',

  // Folders
  'folder.new': 'New folder',
  'folder.name': 'Folder name',
  'folder.rename': 'Rename folder',
  'folder.delete': 'Delete folder',
  'folder.deleteConfirm':
    'Delete the folder "{name}"? The meetings inside are kept — they just move out of the folder.',
  'folder.none': 'No folder',
  'folder.moveTo': 'Move to folder',

  // Meeting list
  'meetingList.searchPlaceholder': 'Search titles, notes and transcripts',
  'meetingList.newMeeting': 'New meeting',
  'meetingList.empty': 'No meetings yet',
  'meetingList.emptyHint': 'Start a recording and it will show up here.',
  'meetingList.noResults': 'No matches',
  'meetingList.noResultsHint': 'Try a different word.',
  'meetingList.resultCount': '{count} results',

  // Meeting
  'meeting.title': 'Title',
  'meeting.rename': 'Rename meeting',
  'meeting.delete': 'Delete meeting',
  'meeting.deleteConfirm':
    'Delete "{title}"? The recording and transcript are deleted too, and this cannot be undone.',
  'meeting.createTitle': 'New meeting',
  'meeting.defaultTitle': 'Meeting {date}',
  'meeting.properties': 'Properties',
  'meeting.participants': 'Participants',
  'meeting.date': 'Date',
  'meeting.time': 'Time',
  'meeting.audio': 'Audio',
  'meeting.status': 'Status',
  'meeting.showMoreSegments': 'Show {count} more',
  'meeting.collapseSegments': 'Show less',
  'meeting.recordingHint': 'You can take notes below while recording',
  'meeting.processing': 'Transcribing and summarizing. This fills in automatically when done.',
  'meeting.transcribing': 'Transcribing…',
  'meeting.summarizing': 'Writing the summary…',
  'meeting.exportMarkdown': 'Export as Markdown',
  'meeting.exported': 'Exported to {fileName}',
  'meeting.exportFailed': 'Export failed',

  // Tabs
  'tab.overview': 'Overview',
  'tab.notes': 'Notes',
  'tab.transcript': 'Transcript',

  // Overview
  'overview.summary': 'Summary',
  'overview.noSummary': 'No summary yet.',
  'overview.summaryCopied': 'Summary copied',
  'overview.actionItems': 'Action items',
  'overview.noActionItems': 'No action items yet.',
  'overview.sendToJira': 'Send to Jira',
  'overview.sendingToJira': 'Sending…',
  'overview.jiraCreated': 'Created issue {key}',
  'overview.jiraFailed': 'Could not create the Jira issue',
  'overview.sharedToSlack': 'Shared to Slack',
  'overview.slackFailed': 'Could not share to Slack',
  'transcript.empty': 'No transcript yet.',

  // Notes
  'notes.placeholder': 'Write your notes…',
  'notes.saving': 'Saving…',
  'notes.savedAt': 'Saved at {time}',
  'notes.saveFailed': 'Could not save your notes',
  'notes.linkText': 'link text',

  // Recording
  'record.button': 'Record',
  'record.newMeeting': 'Start a new meeting',
  'record.uploadAudio': 'Upload an audio file',
  'record.saving': 'Saving…',
  'record.micPermissionTitle': 'Microphone access is required',
  'record.micPermissionBody': 'Allow Dott to use the microphone in System Settings.',
  'record.openSettings': 'Open settings',
  'record.startFailed': 'Could not start recording',
  'record.noMicrophone': 'No microphone was found.',
  'record.micDenied': 'Microphone access was denied or something went wrong.',
  'record.uploadFailed': 'Could not process the audio file',
  'record.audioFiles': 'Audio files',

  // Settings
  'settings.title': 'Settings',
  'settings.description': 'Manage your vault, OpenAI, Jira and Slack setup.',
  'settings.general': 'General',
  'settings.vaultPath': 'Vault path',
  'settings.language': 'Language',
  'settings.languageHint': 'Applies right away, no restart needed.',
  'settings.openAiKey': 'OpenAI API key',
  'settings.keyConfigured': 'configured',
  'settings.keyMissing': 'not set',
  'settings.keyReplaceHint': 'Entering a new key replaces the existing one.',
  'settings.keyMissingHint':
    'Without a key, recording and notes still work, but transcription and summaries do not.',
  'settings.exportAll': 'Export all meetings',
  'settings.exportAllHint': 'Pick a folder to write one Markdown file per meeting.',
  'settings.exportAllDone': 'Exported {count} meetings',

  // Integrations
  'integration.jiraUrl': 'Jira site URL',
  'integration.email': 'Email',
  'integration.apiToken': 'API token',
  'integration.projectKey': 'Project key',
  'integration.connected': 'Connected — saving replaces the current setup.',
  'integration.notConnected': 'Not connected yet.',

  // Shortcuts
  'shortcut.title': 'Shortcuts',
  'shortcut.toggleRecording': 'Start/stop recording',
  'shortcut.focusSearch': 'Search',
  'shortcut.back': 'Back to list',
  'shortcut.saveNotes': 'Save notes',

  // Exported document
  'export.summary': 'Summary',
  'export.actionItems': 'Action items',
  'export.notes': 'Notes',
  'export.transcript': 'Transcript',

  // Errors (main)
  'error.missingOpenAiKey':
    'Transcription and summarization were skipped because no OpenAI API key is set. Add one in settings and try again.',
  'error.audioTooLarge':
    '"{fileName}" is {size}, over the {limit} transcription limit. Please split the file and upload the parts.',
  'error.interrupted': 'Processing stopped because the app was closed. Please try again.',
  'error.noTranscript': 'There is no transcript yet',
  'error.meetingNotFound': 'Meeting not found',
  'error.actionItemNotFound': 'Action item not found',
  'error.vaultNotSet': 'No vault path is configured',
  'error.segmentNotFound': 'Recording file not found',
  'error.jiraNotConfigured': 'Jira needs to be configured first',
  'error.jiraRequestFailed': 'Could not create the Jira issue: {detail}',
  'error.slackNotConfigured': 'Slack needs to be configured first',
  'error.slackRequestFailed': 'Could not send to Slack: {detail}',
  'slack.noSummary': '(no summary)',
  'slack.actionItems': 'Action items',
};
