# HWP Viewer for Nextcloud

Nextcloud에서 한글 문서(.hwp / .hwpx)를 보고 편집하는 앱입니다. Nextcloud 34, 35.

- 렌더링은 브라우저에서 [rhwp](https://github.com/edwardkim/rhwp)(MIT, WebAssembly)로 처리합니다. 문서 서버가 필요 없습니다.
- 편집은 [rhwp-studio](https://github.com/edwardkim/rhwp/tree/main/rhwp-studio)를 앱에 포함해 처리합니다. 기본은 사본 저장이며, 원본은 확인 후에만 덮어씁니다.
- 공개 공유 링크에서는 열람만 됩니다.
- 편집기는 임시 저장을 끈 임베드 모드로 실행하며, 외부 연결을 CSP로 차단합니다.
- 암호 문서는 지원하지 않으며, 원본 편집기와 배치가 다를 수 있습니다.

## 빌드

```bash
npm ci
npm run package   # 편집기 빌드(git 필요) 후 build/hwpviewer.tar.gz 생성
```

## 설치

`build/hwpviewer`를 Nextcloud의 `custom_apps/`에 복사한 뒤 `occ app:enable hwpviewer`를 실행합니다.
파일 아이콘 매핑을 갱신하려면 `occ maintenance:mimetype:update-js`를 실행합니다.

hwp/hwpx를 여는 다른 앱(ONLYOFFICE, Euro-Office 등)이 있으면 기본 열기 앱이 겹칠 수 있습니다.

## 고지

본 제품은 한글과컴퓨터의 한글 문서 파일(.hwp) 공개 문서를 참고하여 개발하였습니다. 한글과컴퓨터와 무관한 프로젝트입니다.

## 라이선스

AGPL-3.0-or-later. 렌더링 엔진의 라이선스는 배포본의 `third-party/`에 있습니다.
