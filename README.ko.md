# Nextcloud용 HWP Viewer

[English](README.md) | **한국어**

Nextcloud 34, 35에서 한글 문서(`.hwp` / `.hwpx`)를 보고 편집합니다.

## 화면

| 열람 | 편집 |
|---|---|
| ![열람](screenshots/viewer-ko.png) | ![편집](screenshots/editor-ko.png) |

## 기능

- 파일 앱과 공개 공유 링크에서 엽니다. [rhwp](https://github.com/edwardkim/rhwp)(MIT, WebAssembly)로 브라우저에서 렌더링하므로 문서 서버가 필요 없습니다.
- 앱에 포함한 [rhwp-studio](https://github.com/edwardkim/rhwp/tree/main/rhwp-studio)로 새 탭에서 편집합니다.
- 기본은 사본 저장이며, 원본은 확인을 거쳐야 덮어씁니다.
- 공개 공유 링크에서는 열람만 됩니다.
- 편집기는 임시 저장이 없는 임베드 모드로 실행하며, 콘텐츠 보안 정책(CSP)으로 외부 연결을 차단합니다.

## 제한 사항

- 원본 편집기와 배치가 다를 수 있고, 저장 시 변환 과정에서 서식이 달라질 수 있습니다.
- 암호 문서는 지원하지 않습니다.
- 앱에 없고 기기에도 설치되지 않은 글꼴은 비슷한 글꼴로 대체됩니다.
- hwp/hwpx를 여는 다른 앱(ONLYOFFICE, Euro-Office 등)이 있으면 기본 열기 앱이 겹칠 수 있습니다.

## 빌드

Node.js와 git이 필요합니다.

```bash
npm ci
npm run package   # 편집기를 빌드한 뒤 build/hwpviewer.tar.gz 생성
```

## 설치

`build/hwpviewer`를 Nextcloud의 `custom_apps/`에 복사한 뒤 `occ app:enable hwpviewer`를 실행합니다.
파일 아이콘을 갱신하려면 `occ maintenance:mimetype:update-js`를 실행합니다.

## 고지

본 제품은 한글과컴퓨터의 한글 문서 파일(.hwp) 공개 문서를 참고하여 개발하였습니다. 한글과컴퓨터와 무관한 프로젝트입니다.

## 라이선스

AGPL-3.0-or-later. 엔진과 글꼴의 라이선스는 배포 파일(`third-party/`, `studio/fonts/licenses/`)에 포함됩니다.
