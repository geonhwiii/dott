export const ko = {
  // 공통
  'common.cancel': '취소',
  'common.save': '저장',
  'common.delete': '삭제',
  'common.deleting': '삭제 중...',
  'common.create': '만들기',
  'common.rename': '이름 변경',
  'common.retry': '다시 시도',
  'common.change': '변경',
  'common.settings': '설정',
  'common.optional': '(선택)',
  'common.me': '나',

  // 온보딩
  'onboarding.welcome': 'Dott에 오신 것을 환영합니다',
  'onboarding.subtitle': '시작하기 전에 몇 가지만 설정해주세요.',
  'onboarding.nickname': '닉네임',
  'onboarding.nicknamePlaceholder': '어떻게 불러드릴까요?',
  'onboarding.nicknameHint': '로컬에만 저장되며, 사이드바에 표시됩니다.',
  'onboarding.vault': 'Vault 폴더',
  'onboarding.chooseFolder': '폴더 선택',
  'onboarding.vaultHint': '회의록과 녹음 파일이 저장될 폴더입니다.',
  'onboarding.openAiKey': 'OpenAI API 키',
  'onboarding.openAiKeyHint':
    '자동 전사와 요약에만 쓰입니다. 지금 넣지 않아도 녹음과 노트 작성은 그대로 쓸 수 있고, 나중에 설정에서 추가할 수 있습니다.',
  'onboarding.start': '시작하기',
  'onboarding.preparing': '준비하는 중...',

  // 사이드바
  'sidebar.allMeetings': '전체 미팅',
  'sidebar.folders': '폴더',
  'sidebar.noFolders': '폴더가 없습니다',
  'sidebar.missingKeyNotice': 'OpenAI 키를 추가하면 자동 전사와 요약이 켜집니다',

  // 폴더
  'folder.new': '새 폴더',
  'folder.name': '폴더 이름',
  'folder.rename': '폴더 이름 변경',
  'folder.delete': '폴더 삭제',
  'folder.deleteConfirm':
    '"{name}" 폴더를 삭제합니다. 안에 있던 미팅은 지워지지 않고 폴더에서만 빠집니다.',
  'folder.none': '폴더 없음',
  'folder.moveTo': '폴더로 이동',

  // 미팅 목록
  'meetingList.searchPlaceholder': '제목, 노트, 대화 내용 검색',
  'meetingList.newMeeting': '새 미팅',
  'meetingList.empty': '아직 미팅이 없습니다',
  'meetingList.emptyHint': '녹음을 시작하면 여기에 표시됩니다.',
  'meetingList.noResults': '검색 결과가 없습니다',
  'meetingList.noResultsHint': '다른 단어로 검색해보세요.',
  'meetingList.resultCount': '{count}개 결과',

  // 미팅
  'meeting.title': '제목',
  'meeting.rename': '미팅 이름 변경',
  'meeting.delete': '미팅 삭제',
  'meeting.deleteConfirm':
    '"{title}"을(를) 삭제하시겠습니까? 녹음 파일과 전사 내용이 모두 삭제되며 되돌릴 수 없습니다.',
  'meeting.createTitle': '새 미팅',
  'meeting.defaultTitle': '미팅 {date}',
  'meeting.properties': '프로퍼티',
  'meeting.participants': '참석자',
  'meeting.date': '날짜',
  'meeting.time': '시간',
  'meeting.audio': '오디오',
  'meeting.status': '상태',
  'meeting.showMoreSegments': '{count}개 더 보기',
  'meeting.collapseSegments': '접기',
  'meeting.recordingHint': '녹음하면서 아래 노트에 바로 메모할 수 있습니다',
  'meeting.processing': '전사하고 요약하는 중입니다. 끝나면 자동으로 채워집니다.',
  'meeting.transcribing': '전사하는 중입니다…',
  'meeting.summarizing': '요약을 만들고 있습니다…',
  'meeting.exportMarkdown': '마크다운으로 내보내기',
  'meeting.exported': '{fileName}으로 내보냈습니다',
  'meeting.exportFailed': '내보내기에 실패했습니다',

  // 탭
  'tab.overview': '개요',
  'tab.notes': '노트',
  'tab.transcript': '대화내용',

  // 개요
  'overview.summary': '요약',
  'overview.noSummary': '아직 요약이 없습니다.',
  'overview.summaryCopied': '요약을 복사했습니다',
  'overview.actionItems': '액션 아이템',
  'overview.noActionItems': '아직 액션 아이템이 없습니다.',
  'overview.sendToJira': 'Jira로 보내기',
  'overview.sendingToJira': '전송 중...',
  'overview.jiraCreated': '{key} 이슈가 생성되었습니다',
  'overview.jiraFailed': 'Jira 이슈 생성 실패',
  'overview.sharedToSlack': 'Slack에 공유했습니다',
  'overview.slackFailed': 'Slack 공유 실패',
  'transcript.empty': '전사된 내용이 없습니다.',

  // 노트
  'notes.placeholder': '노트를 입력하세요...',
  'notes.saving': '저장 중…',
  'notes.savedAt': '{time} 저장됨',
  'notes.saveFailed': '노트를 저장하지 못했습니다',
  'notes.linkText': '링크 텍스트',

  // 녹음
  'record.button': '기록하기',
  'record.newMeeting': '새로운 미팅 시작',
  'record.uploadAudio': '오디오 파일 업로드',
  'record.saving': '저장 중...',
  'record.micPermissionTitle': '마이크 접근 권한이 필요합니다',
  'record.micPermissionBody': '시스템 설정에서 Dott의 마이크 접근을 허용해주세요.',
  'record.openSettings': '설정 열기',
  'record.startFailed': '녹음을 시작할 수 없습니다',
  'record.noMicrophone': '연결된 마이크를 찾을 수 없습니다.',
  'record.micDenied': '마이크 접근이 거부되었거나 오류가 발생했습니다.',
  'record.uploadFailed': '오디오 파일을 처리할 수 없습니다',
  'record.audioFiles': '오디오 파일',

  // 설정
  'settings.title': '설정',
  'settings.description': 'Vault, OpenAI, Jira, Slack 연동을 관리합니다.',
  'settings.general': '일반',
  'settings.vaultPath': 'Vault 경로',
  'settings.language': '언어',
  'settings.languageHint': '앱을 다시 시작하지 않아도 바로 적용됩니다.',
  'settings.openAiKey': 'OpenAI API 키',
  'settings.keyConfigured': '설정됨',
  'settings.keyMissing': '설정 안 됨',
  'settings.keyReplaceHint': '새 키를 입력하면 기존 키를 대체합니다.',
  'settings.keyMissingHint':
    '키가 없으면 녹음과 노트는 그대로 쓸 수 있지만 자동 전사와 요약은 동작하지 않습니다.',
  'settings.exportAll': '모든 미팅 내보내기',
  'settings.exportAllHint': '각 미팅을 마크다운 파일로 저장할 폴더를 고릅니다.',
  'settings.exportAllDone': '{count}개 미팅을 내보냈습니다',

  // 연동 설정
  'integration.jiraUrl': 'Jira 사이트 URL',
  'integration.email': '이메일',
  'integration.apiToken': 'API 토큰',
  'integration.projectKey': '프로젝트 키',
  'integration.connected': '연결됨 — 저장하면 기존 설정을 대체합니다.',
  'integration.notConnected': '아직 연결되지 않았습니다.',

  // 단축키
  'shortcut.title': '단축키',
  'shortcut.toggleRecording': '녹음 시작/정지',
  'shortcut.focusSearch': '검색',
  'shortcut.back': '목록으로',
  'shortcut.saveNotes': '노트 저장',

  // 내보내기 문서
  'export.summary': '요약',
  'export.actionItems': '액션 아이템',
  'export.notes': '노트',
  'export.transcript': '대화 내용',

  // 오류 (main)
  'error.missingOpenAiKey':
    'OpenAI API 키가 없어 전사와 요약을 건너뛰었습니다. 설정에서 키를 추가한 뒤 다시 시도해주세요.',
  'error.audioTooLarge':
    '"{fileName}"이(가) {size}로 전사 한도({limit})를 넘습니다. 파일을 나눠서 업로드해주세요.',
  'error.interrupted': '앱이 종료되어 처리가 중단되었습니다. 다시 시도해주세요.',
  'error.noTranscript': '전사된 내용이 없습니다',
  'error.meetingNotFound': '미팅을 찾을 수 없습니다',
  'error.actionItemNotFound': '액션 아이템을 찾을 수 없습니다',
  'error.vaultNotSet': 'Vault 경로가 설정되지 않았습니다',
  'error.segmentNotFound': '녹음 파일을 찾을 수 없습니다',
  'error.jiraNotConfigured': 'Jira 설정이 필요합니다',
  'error.jiraRequestFailed': 'Jira 이슈 생성 실패: {detail}',
  'error.slackNotConfigured': 'Slack 설정이 필요합니다',
  'error.slackRequestFailed': 'Slack 전송 실패: {detail}',
  'slack.noSummary': '(요약 없음)',
  'slack.actionItems': '액션 아이템',
} as const;
