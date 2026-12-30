# gonimal

Obsidian Default 테마 위에 노트 헤딩(H1~H6) 스타일만 얹는 개인용 테마와 설정 플러그인입니다.

| | 폴더 | 설명 |
| --- | --- | --- |
| 테마 `gonimal` | `theme/` | 순수 CSS. 단독으로 쓸 수 있고, 아무것도 지정하지 않으면 Default와 같게 보입니다. |
| 플러그인 `gonimal Settings` | `plugin/` | 테마의 값을 바꾸는 설정 화면. |

H1~H6마다 글자색과 배경색(라이트/다크 별도), 본문 대비 크기 배율, 하단 구분선을 지정할 수 있습니다.

## 목차

- [설치](#설치)
- [적용 방법](#적용-방법)
- [업데이트와 제거](#업데이트와-제거)
- [적용 범위](#적용-범위)
- [문제 해결](#문제-해결)
- [동작 방식](#동작-방식)
- [검증 상태](#검증-상태)
- [개발](#개발)

## 설치

Obsidian 1.13.1 이상이 필요합니다.

### 1. 파일 받기

[Releases](https://github.com/codemaki/obsidian-gonimal-theme/releases/latest)에서 `gonimal-<버전>.zip`을 받아 압축을 풉니다. 폴더 두 개가 들어 있습니다.

```text
gonimal-<버전>/
├── gonimal/            테마
└── gonimal-settings/   플러그인
```

### 2. Vault에 복사

| 받은 폴더 | 넣을 위치 |
| --- | --- |
| `gonimal` | `<Vault>/.obsidian/themes/` |
| `gonimal-settings` | `<Vault>/.obsidian/plugins/` |

`.obsidian`은 숨김 폴더입니다. Finder에서 <kbd>⌘</kbd><kbd>⇧</kbd><kbd>.</kbd>를 누르면 보입니다. `themes`나 `plugins` 폴더가 없으면 새로 만듭니다.

터미널에서는 압축을 푼 `gonimal-<버전>` 폴더로 이동해 실행합니다. 첫 줄의 경로만 바꾸면 됩니다.

```sh
VAULT="$HOME/path/to/vault"
mkdir -p "$VAULT/.obsidian/themes/gonimal" "$VAULT/.obsidian/plugins/gonimal-settings"
cp gonimal/* "$VAULT/.obsidian/themes/gonimal/"
cp gonimal-settings/* "$VAULT/.obsidian/plugins/gonimal-settings/"
```

### 3. Obsidian에서 켜기

1. Obsidian을 다시 시작합니다.
2. **설정 → 외형 → 테마**에서 `gonimal`을 선택합니다.
3. **설정 → 커뮤니티 플러그인**에서 `gonimal Settings`를 켭니다. 커뮤니티 플러그인을 처음 쓴다면 먼저 사용을 허용해야 합니다.

아무 값도 지정하지 않은 상태에서는 Default 테마와 똑같이 보이는 것이 정상입니다.

### iPhone, iPad

Mac에서 설치한 뒤 Vault를 동기화하고 iOS의 Obsidian을 다시 시작합니다.

- **iCloud Drive:** `.obsidian` 폴더도 Vault와 함께 동기화됩니다.
- **Obsidian Sync:** 동기화 설정에서 테마와 커뮤니티 플러그인 항목을 켭니다.

테마와 플러그인이 꺼져 있으면 iOS에서도 위 3번을 진행합니다.

## 적용 방법

### 설정 화면에서 바꾸기

1. **설정 → gonimal Settings**를 엽니다.
2. 바꿀 헤딩(H1~H6)을 누릅니다.
3. 값을 바꾸면 미리보기와 열려 있는 노트에 바로 반영되고 자동으로 저장됩니다.

| 항목 | 설정 방법 | 허용 값 |
| --- | --- | --- |
| 글자색 | 라이트/다크 각각 입력하거나 색상 선택기 사용 | `#rgb`, `#rrggbb`, `#rrggbbaa` |
| 배경색 | 위와 같음. 물방울 버튼을 누르면 투명 | 위와 같음, `transparent` |
| 크기 배율 | 슬라이더 또는 숫자 입력 | 본문의 0.8~2.5배 |
| 하단 구분선 | 토글 | 켬/끔 |

항목마다 "기본값 사용 중" 또는 "사용자 지정"이 표시됩니다. 기본값으로 되돌리는 방법은 세 가지입니다.

- **항목 하나:** 오른쪽의 되돌리기 버튼
- **헤딩 하나:** 헤딩 페이지 맨 아래의 **기본값 복원**
- **전체:** 첫 화면의 **전체 설정 초기화**

### 예시 설정 가져오기

첫 화면의 **설정 가져오기**에 JSON을 붙여 넣으면 한 번에 적용됩니다. **현재 설정은 모두 바뀌므로** 필요하면 먼저 **설정 내보내기**로 복사해 두세요.

```json
{
  "version": 1,
  "headings": {
    "h1": { "scale": 1.8, "divider": true },
    "h2": { "scale": 1.5, "divider": true },
    "h3": { "scale": 1.3 },
    "h4": { "scale": 1.15 },
    "h5": { "scale": 1.05 },
    "h6": { "scale": 1 }
  }
}
```

색상 키는 `colorLight`, `colorDark`, `backgroundLight`, `backgroundDark`입니다. 적지 않은 항목은 기본값을 따릅니다.

### 플러그인 없이 테마만 쓰기

`theme.css` 상단 Configuration 영역에서 필요한 줄의 주석을 풀고 값을 바꿉니다.

```css
body {
  --gonimal-h1-color-light: #1a1a1a;
  --gonimal-h1-color-dark: #e6e6e6;
  --gonimal-h1-size: 1.8em;          /* 반드시 em 단위 */
  --gonimal-h1-divider-width: 1px;   /* 1px = 표시, 0px = 숨김 */
}
```

테마를 업데이트하면 `theme.css`가 덮어써집니다. 이 내용을 CSS 스니펫에 적어 두면 업데이트해도 유지됩니다.

같은 항목을 여러 곳에서 지정하면 플러그인 → 스니펫 → `theme.css` → Obsidian Default 순으로 우선합니다.

## 업데이트와 제거

**업데이트:** 새 버전의 파일을 위 `cp` 명령으로 덮어쓰고 Obsidian을 다시 시작합니다.

> [!WARNING]
> Finder에서 `gonimal-settings` 폴더를 통째로 **대치**하면 저장된 설정(`data.json`)도 지워집니다. 폴더 안의 파일만 복사하거나 먼저 설정을 내보내세요.

**제거:** 설정에서 다른 테마를 고르고 플러그인을 끈 뒤 `themes/gonimal`과 `plugins/gonimal-settings` 폴더를 지웁니다. 노트 내용은 바뀌지 않습니다.

## 적용 범위

| 위치 | 글자색·크기 | 배경·구분선 |
| --- | --- | --- |
| Reading View, 임베드, 콜아웃 | 적용 | 적용 |
| Live Preview, Source Mode | 적용 | 적용 |
| Live Preview, Source Mode의 인용문·목록 안 헤딩 | 적용 | 적용 안 함 |

파일 제목, 속성, 사이드바, 설정 화면, 플러그인이 만든 제목, 커뮤니티 플러그인 README에는 적용하지 않습니다.

## 문제 해결

| 증상 | 확인할 것 |
| --- | --- |
| 설정을 바꿔도 노트가 그대로임 | 설정 화면에 "gonimal 테마가 적용되어 있지 않습니다"가 보이면 외형에서 `gonimal`을 선택합니다. |
| 테마나 플러그인이 목록에 없음 | 폴더 이름이 `gonimal`, `gonimal-settings`인지, 그 안에 `manifest.json`이 바로 있는지 확인하고 다시 시작합니다. |
| 한쪽 모드에서만 색이 바뀜 | 라이트와 다크는 따로 지정합니다. |
| 인용문이나 목록 안의 헤딩에 배경이 없음 | 편집 화면에서는 지원하지 않습니다. [적용 범위](#적용-범위)를 참고하세요. |

## 동작 방식

- 플러그인은 `body`에 `--gonimal-*` CSS 변수만 씁니다. 이 변수를 읽는 것은 gonimal 테마뿐이라 다른 테마에는 영향이 없고, 비활성화하면 플러그인이 쓴 변수만 지웁니다.
- `--h1-size` 같은 공식 변수는 **읽기만** 합니다. Default 테마는 파일 제목 크기와 색에도 H1 변수를 쓰기 때문에, 공식 변수를 바꾸면 파일 제목까지 바뀝니다. 대신 노트 헤딩 요소에만 속성을 지정하고, 지정값이 없으면 공식 변수를 따릅니다.
- 크기는 `em`입니다. Default의 헤딩과 같은 단위라 본문 글자 크기를 바꾸면 비율대로 따라갑니다.
- 편집기의 배경은 텍스트 선택 표시보다 아래 레이어에 그립니다. 줄에 직접 칠하면 선택 표시가 가려집니다.
- `!important`는 쓰지 않습니다.

## 보안

- 네트워크 요청, 노트 접근, 셸 실행, 동적 코드 실행이 없습니다. 파일은 공식 `loadData`/`saveData`로 자기 `data.json`만 읽고 씁니다.
- 클립보드는 내보내기 창에서 복사를 눌렀을 때 쓰기만 합니다.
- 저장 파일과 가져온 JSON은 허용된 키, 타입, 범위만 통과합니다. 가져오기는 오류가 하나라도 있으면 전체를 거부합니다. 임의의 CSS는 입력할 수 없습니다.
- 런타임 의존성은 없습니다. 개발 의존성은 `obsidian`(타입), `typescript`, `esbuild` 세 개이며 버전을 고정했습니다.
- `npm audit`은 `obsidian` 1.13.1 타입 패키지가 의존하는 `moment`를 보고합니다. 타입 검사에만 쓰이고 빌드 결과물에는 들어가지 않습니다.

## 지원 버전

테마와 플러그인 모두 `minAppVersion`은 `1.13.1`입니다.

- **플러그인:** 공식 선언형 설정 API(`getSettingDefinitions`, 1.13.0)와 하위 페이지의 `displayValue`(1.13.1)를 씁니다. 더 오래된 버전을 지원하려면 폐기 예정인 `display()` 화면을 따로 유지해야 해서 제외했습니다. 최신 API를 실수로 쓰지 않도록 타입도 1.13.1로 고정했습니다.
- **테마:** 더 오래된 버전에서도 동작할 수 있지만 확인하지 않았으므로 플러그인과 맞췄습니다.

실제 앱에서 확인한 버전은 1.16.2뿐입니다.

## 검증 상태

2026-12-30, macOS용 Obsidian 1.16.2의 임시 Vault에서 확인했습니다.

- 테마만 적용했을 때 헤딩, 본문, 파일 제목의 계산된 스타일이 Default와 같음 (보이지 않는 두께 0 테두리의 종류만 다름)
- H1~H6 항목별 독립 적용, 라이트/다크, Live Preview/Source Mode/Reading View
- 본문 크기 16px → 20px 변경 시 배율 유지, 임베드에서 이중 배율 없음
- 여러 줄 헤딩의 배경과 단일 구분선, 텍스트 선택 표시, 클릭 위치, 입력과 실행 취소, 접기
- 테마 전환과 플러그인 비활성화 시 정리, 재시작 후 유지, 팝아웃 창
- 내보내기, 가져오기, 초기화, 잘못된 입력, 저장 실패, 손상된 설정 파일, 외부 변경
- 데스크톱의 모바일 에뮬레이션에서 설정 화면 배치

### 직접 확인이 필요한 항목

- [ ] iPhone/iPad 실기기: 헤딩 표시, 텍스트 선택 표시, 접기, 색상 선택기, JSON 복사
- [ ] PDF 내보내기: Obsidian이 라이트 모드로 출력하므로 라이트 색상이 쓰여야 함
- [ ] 캔버스 카드와 링크 미리보기 팝업의 헤딩
- [ ] 평소 쓰는 플러그인 및 CSS 스니펫과 함께 사용

## 알려진 제한

- `Heading` 다음 줄에 `===`를 쓰는 방식의 헤딩은 편집기에서 글자 줄 바로 아래에 구분선이 생기고 `===`는 그 아래에 보입니다.
- 색상 선택기는 투명도를 다루지 못합니다. `#rrggbbaa`를 직접 입력하면 이후 선택기로 색을 바꿔도 투명도가 유지됩니다.
- 테마는 `.HyperMD-header-N`, `[data-heading]`에 의존합니다. 공식 문서에 고정된 이름이 아니므로 Obsidian 업데이트로 바뀔 수 있으며, 그 경우 해당 스타일만 빠지고 Default 모양으로 보입니다.
- `loadData`와 `saveData`는 실패를 알려 주지 않습니다. 그래서 저장 후 다시 읽어 확인하고, `loadData`가 `undefined`를 돌려주면 읽기 실패로 봅니다. 이 구분은 문서에 없는 1.16.2의 동작입니다.

## 개발

```sh
cd plugin
npm ci          # 개발 의존성 설치
npm run check   # 타입 검사
npm test        # 설정 검증 로직 테스트
npm run build   # 위 두 가지 + 번들 생성
```

설치할 플러그인 파일은 `plugin/dist/`에 생깁니다. 테마는 빌드 없이 `theme/`의 파일을 그대로 씁니다.

테스트는 TypeScript 파일을 바로 읽으므로 Node.js 22.18 이상이 필요합니다.

- `src/settings.ts`: 데이터 구조, 검증, CSS 변수 변환
- `src/main.ts`: 불러오기, 저장, 변수 적용과 정리
- `src/tab.ts`, `src/modals.ts`: 설정 화면

## 참조한 공식 자료

2026-12-30에 확인했습니다.

- [개발자 문서](https://docs.obsidian.md/): Build a theme, Theme guidelines, Manifest, CSS variables(Headings), Settings (저장소 `cf4de82`, 2026-12-28)
- [obsidian-api](https://github.com/obsidianmd/obsidian-api) 1.16.0: 타입 정의와 CHANGELOG (`3dd534d`)
- [obsidian-sample-plugin](https://github.com/obsidianmd/obsidian-sample-plugin) (`ee71d2a`), [obsidian-sample-theme](https://github.com/obsidianmd/obsidian-sample-theme) (`beff415`)
- Obsidian 1.16.2에 포함된 기본 `app.css`와 실제 DOM
