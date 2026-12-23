# 출시판(스토어 앱) 만들기 안내

무료판(cube-mate.web.app, 친구 테스트용)과 출시판(앱스토어·구글 플레이)은 같은 main 코드에서 빌드 스위치로 나뉜다.
출시판만 결제·어른 확인·무료 한도가 켜진다 (`src/edition.ts`의 `IS_APP_EDITION`).

## 1. 무료/유료 경계 (src/paid/)
| 항목 | 무료 | 평생 이용권 |
|---|---|---|
| 큐브 배우기 섬 | 섬 0~2 (조각 알기·흰 꽃·흰 십자) | 섬 3~8 전부, 지도에 🔒 표시 |
| 빨리 맞추기 | 처음 3번, 그 뒤 하루 1번 | 제한 없음 |
| 친구 도감·완주 상장 | (섬 8까지 가야 받으므로 사실상 유료) | 포함 |

- 잠긴 곳을 누르면: 큐비가 "엄마 아빠를 불러 줘!" → 어른 확인(두 자리×한 자리 곱셈) → 어른용 구매 창(가격·구매·구매 복원·가족 공유 안내).
- 완성 화면 맨 아래에 어른용 '모든 섬과 빨리 맞추기 열기' 카드 (안 샀을 때만).
- 어른 확인은 결제와 의견 보내기 앞에 있다. 상장은 공유 창 없이 사진첩에 바로 저장하므로 없다. 한 번 통과하면 5분 동안 다시 묻지 않는다.
- 기록: 이 기기 localStorage `cube-mate-paid` ({unlocked, fastDone, lastFastDay}).
- 테스트: `npm run dev:app` → 가짜 스토어가 '₩19,900 (TEST)'로 바로 열어 준다. 처음 상태로 되돌리려면 브라우저 개발자 도구에서 `localStorage.removeItem('cube-mate-paid')`.

## 2. 상품 등록 (두 스토어 같은 ID)
- 상품 ID: `cubemate_lifetime` (src/paid/purchase.ts `PRODUCT_ID`)
- App Store Connect: 앱 내 구입 → **비소모품(Non-Consumable)**, 가족 공유 켜기, 가격 ₩19,900 / $12.99 (출시 2주 할인은 가격 일정으로).
- Play Console: 수익 창출 → 인앱 상품 → **일회성 제품**, 같은 ID.
- 결제는 `@capgo/native-purchases`로 애플·구글 결제를 직접 부른다 (RevenueCat 같은 바깥 서버 없음 → 키즈 카테고리의 '제3자 전송 없음'에 맞음).

## 3. 정우 맥에서 처음 한 번 (터미널)
```bash
cd ~/dev/cube_mate
git pull && npm install          # 새 패키지: Capacitor, 결제, 글꼴
npm run build:app                # dist-app 만들기
npx cap add ios                  # ios/ 폴더 생성 (Xcode·CocoaPods 필요)
npx cap add android              # android/ 폴더 생성
npm run app:assets               # assets/icon-only.png, splash.png → 아이콘·스플래시 전부 생성
npx cap sync
```
그다음 두 가지 설정을 직접 넣는다.
- **iOS 카메라 문구** `ios/App/App/Info.plist`
  ```xml
  <key>NSCameraUsageDescription</key>
  <string>큐브 색을 읽으려고 카메라를 써요. 사진은 저장하거나 보내지 않아요.</string>
  ```
  (영어: "The camera reads your cube's colors. Photos are never saved or sent." → InfoPlist.strings로 현지화)
- **iOS 사진 추가 문구** `NSPhotoLibraryAddUsageDescription`도 같은 파일에 있어야 한다 (없으면 상장 저장을 누를 때 앱이 꺼진다)
- **안드로이드 카메라 권한** `android/app/src/main/AndroidManifest.xml`
  ```xml
  <uses-permission android:name="android.permission.CAMERA" />
  <uses-feature android:name="android.hardware.camera" android:required="false" />
  ```
- iOS 언어별 앱 이름: Xcode에서 `ios/App/App/ko.lproj`·`en.lproj` 폴더(InfoPlist.strings)를 App 타깃에 끌어다 넣고, 프로젝트 Info → Localizations에 Korean 추가 (홈 화면 이름이 한국어 기기에선 '꼬마 큐브')
- 앱 ID는 `capacitor.config.ts`의 `appId` = `com.podokorean.cube` (정우 확정 2026-12-08, 스토어에 올린 뒤에는 못 바꿈).

## 4. 매번 고친 뒤
```bash
npm run app:sync        # 출시판 빌드 + iOS·안드로이드에 복사
npx cap open ios        # Xcode → 실기기 실행 / Archive → TestFlight
npx cap open android    # Android Studio → 실기기에서 실행
npm run app:android     # 플레이 콘솔에 올릴 파일 만들기 (출시판 빌드 + 복사 + 서명까지 한 번에)
```
- 안드로이드 결과물: `android/app/build/outputs/bundle/release/app-release.aab`. 올릴 때마다 `android/app/build.gradle`의 `versionCode`를 1씩 올린다.
- **안드로이드 서명 설정 (맥에서 처음 한 번):** 비밀번호는 깃에 올라가지 않게 프로젝트 밖 `~/dev/keys/playstore/cube_mate.properties`에만 적는다. `build.gradle`이 빌드할 때 이 파일을 읽는다.
  ```
  storeFile=/Users/jwpark/dev/keys/playstore/cube_mate_upload.jks
  keyAlias=upload
  storePassword=키 저장소 비밀번호
  keyPassword=키 비밀번호
  ```
  비밀번호에 역슬래시(`\`)가 있으면 두 번(`\\`) 적는다. 파일이 없으면 '[서명] … 파일이 없어' 경고가 나오고 서명 없이 만들어진다.
- 새 음성을 public/voice에 넣었으면 먼저 `npm run voice:compress` (64kbps 모노로 줄임, ffmpeg 필요).
- 결제 시험: iOS는 Xcode StoreKit 설정 파일 또는 샌드박스 계정, 안드로이드는 내부 테스트 + 라이선스 테스터.

- 스플래시는 안드로이드만 언어별 그림이다 (`assets/splash.png` 영어, `assets/splash-ko.png` 한국어). `npm run app:assets`는 영어 그림만 만들므로, 실행한 뒤에는 안드로이드 `drawable-ko-*`를 한국어 그림으로 따로 바꿔야 한다. 아이폰 첫 화면은 아이폰이 직접 그려 한국어 그림을 골라 주지 않으므로 글자 없는 큐비 그림 `LaunchCube.imageset`(2048픽셀)을 쓴다. 2732픽셀은 25MB 한도를 넘어 검은 화면이 나온다.

## 5. 키즈 카테고리·심사 점검표
- [x] 광고·분석 SDK 없음 (애드몹·애널리틱스 미사용)
- [x] 글꼴을 앱 안에 넣음 (구글 폰트 서버 요청 없음)
- [x] 결제·의견 보내기 앞에 어른 확인. 상장 저장은 앱 밖으로 나가지 않아(사진첩에 바로 저장, 사진 '추가만' 권한) 어른 확인 없음
- [x] 카메라 영상은 기기 안에서만 색 읽기, 저장·전송 없음
- [x] 심사용 코드는 안드로이드 앱에만 있음 (`src/paid/review.ts`). 화면에 버튼은 없고, 어른 확인 창 제목을 3초 누르면 입력란이 나옴. 애플은 자체 코드로 유료 기능 여는 것을 금지(지침 3.1.1), 구글은 심사팀에게 유료 기능 접근 방법을 알려 달라고 함
- [ ] Google Play: 앱 콘텐츠 → 앱 액세스 권한에 심사용 코드와 쓰는 법을 영어로 적기 (`store/android/app-access-en.md` 붙여 넣기)
- [x] 구매 복원 버튼, 구독 아님을 구매 창에 표시
- [x] 앱 안에서 개인정보처리방침 보기 (홈 맨 아래, 앱 안 창)
- [ ] 개인정보처리방침 주소 (public/privacy.html → https://cube-mate.web.app/privacy.html), 연락 이메일 채우기
- [ ] App Store: 연령 등급 '어린이용' 6~8세, 앱 개인정보는 '기타 사용자 콘텐츠' 수집으로 신고 (의견 보내기의 글·나이대가 구글 시트에 남음. 신원과 연결 안 됨, 추적 안 함)
- [ ] Google Play: 가족 정책 프로그램, 대상 연령 6~8세(필요하면 5세 이하 포함), 데이터 보안 양식
- [ ] 4.2(최소 기능) 대비: 심사 메모에 '오프라인 동작, 3D 안내, 음성 400여 개, 섬 9개 코스' 설명 + 데모 영상
- [ ] 스토어 스크린샷·설명 (한국어·영어)
