# dsh-railway-window

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 대응) · Node `^24.22.3 || >=26.13.1` · 완전 오프라인 로컬 읽기 전용 플러그인
<!-- /automd:compat -->

## 개요

`dsh-railway-window`는 DeepSeek Harness(DSH)용 철도 시공 차단작업(천창) 대장 오프라인 검증 플러그인입니다. 일일 헤더와 각 차단작업 행(JSON / YAML)을 읽어 7개 규칙으로 작업 내용/명령번호, 시작·종료 시계열, 소요시간 산술, 승인·신청 시간 관계, 작업 유형, 번호 고유성 및 헤더 메타데이터를 점검합니다.

![dsh-railway-window 도구 카드](docs/assets/dsh-railway-window-tool-card-2026-12-13.png)

## 빠른 시작

1. DeepSeek Harness에 설치하고 활성화합니다:

```bash
dsh plugin --profile <name> add dsh-railway-window
```

2. 내장 샘플(`samples/quickstart/input/RW-001-unsafe.json`)을 실행합니다:

```bash
node samples/quickstart/run.mjs
```

예상 출력: `railway_window: 1 issue(s) — error 0, warn 1, info 0` 및 `skipped: 1`.

![빠른 시작 스크린샷](docs/assets/quickstart.png)

## 핵심 기능

- **작업 범위 및 시간 순서 검증(`RW-001`, `RW-002`)**: 각 행의 `workContent` 또는 `permitNo` 기재 여부와 시작·종료 시각 순서를 확인합니다.
- **시간 산술 및 승인 상한 검증(`RW-003`, `RW-004`)**: 일(day) 단위 차이 산술(기본 허용오차 `0.01`일)과 승인 시간의 신청 시간 초과 여부를 점검합니다.
- **기관별 분류·번호 중복·헤더 점검(`RW-005`, `RW-006`, `RW-007`)**: 사용자 정의 분류 목록, `windowNo` 고유성, 헤더 일자 및 철도국 선언을 확인합니다.
- **투명한 위치 추적 및 건너뛰기 보고**: 행 번호, 원본 열 이름, `found`/`expected`/`fix`를 제시하며 미설정·결측 항목은 `skipped`에 기록합니다.

## 작동 방식

로컬 JSON/YAML 대장을 fail-closed 방식으로 읽고 `rules/railway-window.yaml` 또는 사용자 규칙으로 벽시계 기준 7개 규칙을 실행해 구조화된 도구 카드로 반환합니다.

![dsh-railway-window 워크플로](docs/assets/dsh-railway-window-flow-v5-light.svg)

## 명령어, 도구 및 UI

| 도구 이름 | 주요 입력 | 출력 요약 |
| --- | --- | --- |
| `railway_window` | `file` 또는 `material`(택1), 선택 `rulesFile`, `only` | `issueCount`, 등급별 집계(`error`/`warn`/`info`), 위치 정보 및 `skipped` 목록 |

자세한 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 구성

기본 설정으로 바로 사용할 수 있으며 `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`(기본 `120000`ms)로 기관 분류(`RW-005`)를 활성화하거나 단위 불일치 규칙을 비활성화할 수 있습니다. [docs/configuration.md](docs/configuration.md) 참조.

```yaml
dsh-railway-window:
  disabledRules:
    - RW-003
  skipNotes: 분 단위 대장이므로 일 단위 시간 산술 검증 제외
```

## 보안 경계, 권한 및 알려진 제한 사항

- **오프라인·읽기 전용**: `network: false`, `writes: []`, `external: []`로 관제 시스템 연동이나 파일 수정이 전혀 없습니다.
- **단위 및 자정 경과 제한**: `RW-003`은 일 단위 계산이며 `RW-002`는 날짜 없는 `23:30`~`01:30` 자정 경과를 자동 추론하지 않으므로 날짜를 함께 표기해야 합니다.
- **벽시계 기준**: 시간대 변환 없이 입력 문자열 기준 벽시계 연산을 수행합니다.
- **보안 정책**: [SECURITY.md](SECURITY.md) 참조.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 대응)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 관리자**: `pnpm@11.28.5`
- **플랫폼**: Windows, macOS, Linux(순수 ESM, 런타임 외부 의존성 없음)

## 확장 및 고급 사용법

- **기관별 작업 분류**: `rules/railway-window.yaml`을 복사해 `RW-005` `values`를 채우고 `rulesFile`로 지정합니다.
- **확장 헤더 점검**: `RW-007` `fields`에 `skylightPlanNo` 등을 추가할 수 있습니다.
- **문제 해결**: [TROUBLESHOOTING.md](TROUBLESHOOTING.md) 참조.

## 자주 묻는 질문

**`23:30`에서 `01:30`이 시간 역전 경고로 뜨는 이유는 무엇인가요?**
`RW-002`는 날짜 없는 시각 쌍에서 자정 경과를 추론하지 않으므로 전체 날짜를 포함하거나 해당 규칙을 비활성화하세요.

**`RW-005`가 항상 `skipped`되는 이유는 무엇인가요?**
철도국마다 분류 명칭이 달라 오탐을 막기 위해 출고 시 `values`를 비워 두었기 때문입니다.

**문제 목록이 비어 있으면 대장이 완전히 적합한가요?**
아닙니다. `skipped` 목록도 함께 확인하고 반드시 관제·안전 담당자의 최종 검토를 거쳐야 합니다.

## 생태계 및 상호 운용성

PerryLink의 DeepSeek Harness 플러그인 패밀리에 속하며 `dsh-site-log-check`, `dsh-safety-brief-check`, `dsh-hidden-risk-map`과 함께 사용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 확인하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run build
pnpm run check
```

변경 이력은 [CHANGELOG.md](CHANGELOG.md), 라이선스는 [Apache-2.0](LICENSE)입니다.
