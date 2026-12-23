# 큐비 음성 파일 자리

타입캐스트로 녹음한 mp3를 아래 이름 그대로 이 폴더에 넣으면 앱이 자동으로 재생합니다.
파일이 없으면 소리 없이 글자로만 나옵니다. (한국어만)

> 지금 녹음해야 할 것(새로·교체)만 모은 목록: `docs/audio_todo.md` (항상 최신으로 유지)

## 완성 보상 (src/i18n/rewardsKo.ts)
| 파일 | 문구 |
|---|---|
| praise-1.mp3 | 우와! 네가 해냈어! |
| praise-2.mp3 | 최고야! 큐브 박사님 같아! |
| praise-3.mp3 | 끝까지 해냈구나! 정말 멋져! |
| praise-4.mp3 | 짝짝짝! 큐비가 깜짝 놀랐어! |
| praise-5.mp3 | 대단해! 너는 큐브 왕이야! |
| transform.mp3 | 짜잔! 큐비가 변신했어! |

완성할 때마다 praise-1~5 중 하나가 무작위로 나오고, 스티커 10장을 채우면 transform.mp3가 나옵니다.

## 실수 알아채기 (src/i18n/checkKo.ts) — 2026-11-20 추가 (녹음 원본 audios/audio_45~61)
빨리 맞추기 도중 매번 색 하나를 짚어 주고, 전체의 1/3·2/3 지점(guideKeep 직전)에 "똑같아?"를 묻고, '달라'면 면 2~3개로 지금 모습을 찾습니다.
| 파일 | 문구 | 언제 |
|---|---|---|
| watchR.mp3 | 빨간색이 어디로 가는지 봐! | 매번 돌릴 때 (짚은 칸 색) |
| watchO.mp3 | 주황색이 어디로 가는지 봐! | 〃 |
| watchY.mp3 | 노란색이 어디로 가는지 봐! | 〃 |
| watchG.mp3 | 초록색이 어디로 가는지 봐! | 〃 |
| watchB.mp3 | 파란색이 어디로 가는지 봐! | 〃 |
| watchW.mp3 | 흰색이 어디로 가는지 봐! | 〃 |
| checkAsk.mp3 | 잠깐! 너의 큐브도 이렇게 생겼어? | 1/3·2/3 지점 확인 |
| checkHow.mp3 | 똑같으면 동그라미, 다르면 가위표를 눌러 줘! | checkAsk 바로 뒤, 5초 머뭇거리면 다시 (최대 2번). audios/audio_63_똑같으면_동그라미__다르면_가위표를_눌러_줘_.mp3 |
| recoverStart.mp3 | 괜찮아! 큐비가 찾아 줄게! | '달라'를 고른 직후 |
| recoverShowF.mp3 | 초록 면을 보여 줘! | 카메라로 찍기 |
| recoverShowU.mp3 | 이번엔 흰색 면을 보여 줘! | 〃 |
| recoverShowR.mp3 | 빨간 면도 보여 줘! | 〃 (두 면으로 못 좁혔을 때) |
| recoverPaintF.mp3 | 초록색 면을 똑같이 칠해 줘! | 직접 칠하기 (카메라를 못 쓸 때) |
| recoverPaintU.mp3 | 흰색 면을 똑같이 칠해 줘! | 〃 |
| recoverPaintR.mp3 | 빨간색 면을 똑같이 칠해 줘! | 〃 |
| recoverHold.mp3 | 초록색 면이 앞으로 오게 잡아 줘! | 찍을 면이 아닌 면을 보여 줬을 때 |
| recoverFound.mp3 | 찾았다! 여기서부터 다시 가자! | 지금 모습을 찾아 다시 시작할 때 |
| recoverLost.mp3 | 음, 잘 모르겠어. 큐브를 전부 보여 줘! | 못 찾았을 때 |

## 큐비 안내 음성 (src/voice/voice.ts)
파일 이름 = 문구 키(src/i18n/ko.ts). 예: `guideTurn.mp3` = "여기를 화살표 방향으로 한 번 돌려!"
- 홈: homeHello, homeGo (큐비를 누르면 재생)
- 찍기: scanIntro, scanAlign, scanSeen, scanCaptured_U/R/F/D/L/B, scanNext, scanAllDone, scanNoCenter, scanError
- 색 확인: editGo, editSolving, alreadySolved, errIncomplete, errAny
- 안내: guideTotal, guideHold, guideKeep(전체의 1/3·2/3 지점, 한 템포 쉬고), guideTurn(2), guideThen(2), guidePraise1~5, guideHalf, guideLast, cubiHelp
- 변신: transform.mp3 (audios/audio_39)
- 완성: doneTitle. doneAgain("또 하고 싶으면 노란색 버튼을 눌러 줘!", audios/audio_62)은 2026-12-23부터 사용 안 함(버튼이 '홈으로 가기'로 바뀜) (praise-1~5.mp3는 현재 재생하지 않음)
- guideBNote.mp3는 더 이상 쓰지 않음
말풍선의 큐비를 누르면 마지막 말을 다시 들려줍니다.

- 효과음 "짜잔~": src/voice/sfx.ts에서 Web Audio로 합성(파일 없음), 완성 화면에서 음성 앞에 재생
- homeGo(audio_1), editSolving(audio_17)은 사용 안 함

## 꼬마 코스(큐브 배우기 섬) 음성 — 2026-11-27 녹음 64개 적용 (녹음 원본 audios/audio_64~127)
아직 없음: 1층 화면 연습 10개(introLayer~cornerAway, 보류), introPetalBottom. 파일이 없으면 글자만 보임.
문구와 대사는 src/i18n/courseKo.ts, 파일 이름 = 키.
- 지도: courseMapHello, courseLocked, courseChoose("어떤 걸 해 볼까?", 레벨 고르기)
- 조각 알기: quizFindEdge, quizFindCorner, quizWhere, quizRight, quizWrong, quizWhereWrong
- 흰 꽃 화면 연습: introDaisy, introPetalSide, introPetalBottom, introPetalBusy, petalAsk, petalTipSide, petalTipBottom, petalTipBusy, petalRight, petalAway, petalReset
- 흰 십자 화면 연습: introCross, introCrossDrop, introCrossMatch, crossAsk, crossTipDrop, crossTipMatch, crossRight (멀어졌을 때는 petalAway를 같이 씀)
- 1층 화면 연습(오른손 춤): introLayer, introCornerDance1, introCornerDanceMore, introCornerBring, cornerAsk, cornerTipDance1, cornerTipDanceMore, cornerTipBring, cornerRight, cornerAway
- 연습: practiceCheck1~3("흰 꽃이/흰 십자가/1층이 잘 완성됐는지 확인해 보자!", 다 했어! 뒤 확인 화면), practiceMix, practiceHold, practiceGoal1~3, practiceTip1~3, practiceGuideIntro, practiceLeft("잘했어! 조금 남았어", 숫자 없이), practiceNowTry, practiceAlready, practiceCount(숫자 없이 녹음 시 "조금만 더!"), practiceSides, practiceSidesFix, practiceScanFail, practiceShowD, practiceShowU, practicePaintD, practicePaintU, practiceRehold("다시 노란색이 하늘, 초록이 나를 보게 잡아!", 보여 준 뒤 같이 하기 전), courseTogetherNote("다 섞으면 큐비한테 보여 줘! 한 조각씩 같이 맞추자", 같이 해 보기 섞기 화면)
- 결과: courseGood1~3, courseGoodHint, courseReviewDone("복습 끝! 잘 기억하고 있네!"), courseStar("별을 받았어!"), courseLeft1("한 번만 더 하면 별!"), courseLeft2("두 번 더 하면 별!"), courseLeft3("세 번 하면 별!"), courseRescued0~3
같이 돌리기 안내는 빨리 맞추기 녹음(guideTurn 등)을 그대로 씁니다.

## 2층 섬 음성 — 2026-11-30 오른쪽/왼쪽 미끄럼틀 춤 레슨 (한국어 녹음 적용 51개: audios/audio_248~298 → public/voice/<키>.mp3, 영어 적용 2026-12-04)
한국어는 public/voice/<파일>, 영어는 public/voice/en/<파일>. 파일이 없으면 글자만 나옵니다.
| 파일 이름 | 한국어 | English |
|---|---|---|
| introLayer2.mp3 | 이번엔 2층을 맞출 거야! | Now, the second layer! |
| introLayer2Note.mp3 | 노란색이 없는 두 색 조각을 4개 넣자! | Put in the 4 pieces with no yellow! |
| introSlideRight.mp3 | 조각이 미끄럼틀 타듯 2층으로 쏙 내려가! 그래서 미끄럼틀 춤이야! | The piece slides down into the second layer, like on a slide! That's the slide dance! |
| introSlideRightNote.mp3 | 미끄럼틀 춤을 추려면 두 단계가 필요해! | The slide dance takes two steps! |
| introPairCall.mp3 | 먼저, 조각이 들어갈 자리의 아래에 있는 세 색 친구를 옆에 불러와! | First, call the three-color friend from under the spot to sit next to the piece! |
| introPairCallNote.mp3 | 네 번 돌리면 둘이 나란히 붙어. 짝꿍 완성! | Four turns and they're side by side. Partners! |
| introPairDown.mp3 | 짝꿍이 손잡고 같이 미끄럼틀을 타고 내려가! | The partners hold hands and slide down together! |
| introPairDownNote.mp3 | 세 색 친구도 두 색 조각도 제자리에 쏙! | Both pieces pop into place! |
| introFrontStart.mp3 | 이번엔 왼쪽 미끄럼틀 춤! 조각이 왼쪽으로 미끄러져 내려가! | Now, the left slide dance! The piece slides down to the left! |
| introFrontStartNote.mp3 | 오른쪽 미끄럼틀 춤이랑 순서만 약간 달라! | Just like the right slide dance, in a slightly different order! |
| introSlideRule.mp3 | 조각이 오른쪽으로 굴러 내려가려면 오른쪽 미끄럼틀! | To roll the piece down to the right, slide right! |
| introSlideRuleNote.mp3 | 위 큐브의 하늘색 부분처럼 넣을 자리는 항상 오른쪽 앞에 두고 잡아! | Like the sky-blue spot on the cube above, always hold the spot to fill at the front-right! |
| introSlideFront.mp3 | 조각이 왼쪽으로 굴러 내려가려면 왼쪽 미끄럼틀! | To roll the piece down to the left, slide left! |
| introSlideFrontNote.mp3 | 왼쪽으로 미끄러져 들어가! | It slides to the left! |
| introSlideMatch.mp3 | 색이 다르면 윗면을 돌려서 맞춰! | Colors don't match? Turn the top! |
| introSlideMatchNote.mp3 | 맞추면 그때 춤! | Then dance! |
| coursePuzzle_slide1.mp3 | 오른쪽 미끄럼틀 춤 | Right slide dance |
| coursePuzzle_slideFront.mp3 | 왼쪽 미끄럼틀 춤 | Left slide dance |
| coursePuzzle_slideChoose.mp3 | 오른쪽? 왼쪽? | Right or left? |
| coursePuzzle_slideMatch.mp3 | 색 맞추고 춤 | Match and slide |
| layer2Ask.mp3 | 반짝이는 조각을 하늘색 자리에 넣어 봐! | Put the shiny piece in the blue spot! |
| layer2TipSlide1.mp3 | 구호와 함께 연습하면 기억하기 쉬울 거야! | Practice with the chants and it's easier to remember! |
| layer2TipChoose.mp3 | 조각이 어느 쪽으로 굴러 내려가야 하는지 봐! | Look which way the piece should roll down! |
| layer2TipMatch.mp3 | 윗면을 돌려 색을 맞추고 춤을 춰! | Turn the top to match, then dance! |
| layer2Right.mp3 | 쏙 들어갔어! | It's in! |
| layer2PairDone.mp3 | 짝꿍 완성! 이제 손잡고 같이 내려가자! | Partners! Now hold hands and slide down together! |
| layer2Away.mp3 | 앗, 멀어졌어. 되돌려 볼까? | Oops! Undo it? |
| practiceBefore3.mp3 | 먼저 혼자 1층까지 만들어 봐! | First, make the first layer! |
| practiceNotYet3.mp3 | 아직 1층이 안 됐어! | The first layer isn't done yet! |
| practiceStageDone2.mp3 | 1층 완성! 이제 2층이야! | First layer done! Now the second! |
| courseGoal3.mp3 | 이 조각을 하늘색 자리에 넣자! | Let's put this piece in the blue spot! |
| courseGoalStuck3.mp3 | 거꾸로 끼었어! 꺼냈다 다시 넣자! | It's in backwards! Take it out first! |
| courseWhyEdgeSlot.mp3 | 자리가 오른쪽 앞에 오게 큐브를 돌려! | Turn the cube so the spot is front-right! |
| courseWhyEdgeTurnStuck.mp3 | 끼인 조각이 오른쪽 앞에 오게 돌려! | Turn the cube so the stuck piece is front-right! |
| courseWhySetupMatch.mp3 | 윗면을 돌려 옆 색을 맞추자! | Turn the top to match the side color! |
| courseWhyEdgeFront.mp3 | 조각이 오른쪽으로 굴러 내려가야 해! 먼저 세 색 친구를 불러오자! | The piece has to roll down to the right! First, call the three-color friend! |
| courseWhyEdgeRight.mp3 | 조각이 왼쪽으로 굴러 내려가야 해! 먼저 세 색 친구를 불러오자! | The piece has to roll down to the left! First, call the three-color friend! |
| courseWhyEdgeStuck.mp3 | 오른쪽 춤으로 꺼내자! | Slide right to pull it out! |
| practiceGoal4.mp3 | 1층을 만들고 두 색 조각 4개를 2층에 넣어! | Make the first layer, then fill the second! |
| practiceTip4.mp3 | 옆 색을 맞추고 미끄럼틀 춤! | Match the side color, then slide! |
| practiceCheck4.mp3 | 2층까지 됐는지 확인하자! | Let's check the second layer! |
| practiceSides3.mp3 | 옆 두 줄도 그림이랑 같아? | Do the two side rows match? |
| practiceSidesFix3.mp3 | 옆 두 줄을 다시 맞춰 보자! | Let's fix the two side rows! |
| courseRescued4.mp3 | 콩콩을 구했어! | You saved Kongkong! |
| cheerAwayLeft.mp3 | 왼쪽 비켜! | Away left! |
| cheerRaise.mp3 | 올려! | Up! |
| cheerTilt.mp3 | 기울여! | Tilt! |
| cheerBack.mp3 | 돌아와! | Back! |
| cheerDown.mp3 | 내려! | Down! |
| cheerStand.mp3 | 세워! | Stand! |
| cheerAwayRight.mp3 | 오른쪽 비켜! | Away right! |

## 완성 섬 음성 — 2026-12-03 도리도리 춤 레슨 (46개, 한국어 적용 2026-12-03: audios/audio_409~454, 영어 적용 2026-12-04. 지금 녹음할 목록은 docs/audio_todo.md의 링크 문서)
도리도리 춤 구호는 '내려!'(cheerDown)·'아래 비켜!'(cheerBottomAway)·'올려!'(cheerRaise)·'아래 돌아와!'(cheerBottomBack).
| 파일 이름 | 한국어 | English |
|---|---|---|
| courseRescued8.mp3 | 도리를 구했어! | You saved Dori! |
| coursePuzzle_twist1.mp3 | 도리도리 춤 | Wiggle dance |
| coursePuzzle_twistUp.mp3 | 노란색이 위로 | Yellow on top |
| coursePuzzle_twistNext.mp3 | 끝까지 완성 | Finish the cube |
| cheerBottomAway.mp3 | 아래 비켜! | Bottom away! |
| cheerBottomBack.mp3 | 아래 돌아와! | Bottom back! |
| introTwist.mp3 | 마지막이야! 노란색이 옆을 보는 꼭짓점을 돌리면 큐브 완성! | Last step! Twist the corners with yellow on the side, and the cube is done! |
| introTwistSpin.mp3 | 조각이 제자리에서 빙그르 돌면 돼! | The piece just needs to spin in its spot! |
| introTwistSpinNote.mp3 | 노란색이 위로 올라오는 걸 잘 봐! | Watch the yellow come to the top! |
| introTwistDance.mp3 | 꼭짓점을 돌려 주는 도리도리 춤이야! | This is the wiggle dance. It twists a corner! |
| introTwistDanceNote.mp3 | 춤을 두 번 추고 노란색이 위를 보는지 확인해! | Dance twice, then check if yellow is on top! |
| introTwistUp.mp3 | 두 번 췄는데 노란색이 위가 아니면? | Danced twice but yellow isn’t on top? |
| introTwistUpNote.mp3 | 두 번 더 추면 돼! 노란색이 위를 볼 때까지! | Dance two more times, until yellow is on top! |
| introTwistNext.mp3 | 큐브는 돌리지 말고, 윗줄만 돌려 다음 친구를 데려와! | Don’t turn the whole cube. Turn only the top to bring the next friend! |
| introTwistNextNote.mp3 | 아래가 망가져 보여도 괜찮아! | It’s okay if the bottom looks broken! |
| introTwistTrust.mp3 | 끝까지 춤추면 망가진 곳이 전부 돌아와! | Dance to the end and every broken part comes back! |
| introTwistTrustNote.mp3 | 망가져 보여도 멈추지 마! | Don’t stop, even if it looks broken! |
| twistAskOne.mp3 | 반짝이는 조각의 노란색을 위로 올려 봐! | Bring the yellow of the shining piece to the top! |
| twistAsk.mp3 | 노란색이 위를 볼 때까지 춤을 춰! | Dance until yellow is on top! |
| twistAskNext.mp3 | 노란 꼭짓점을 모두 위로 돌려 큐브를 완성해! | Twist all the yellow corners up and finish the cube! |
| twistRight.mp3 | 노란색이 위로 올라왔어! | Yellow is on top! |
| twistRightAll.mp3 | 우와, 큐브가 다 돌아왔어! 완성이야! | Wow, everything came back! The cube is done! |
| twistAway.mp3 | 앗, 멀어졌어. 되돌려 볼까? | Oops, it moved away. Undo it? |
| twistTipOne.mp3 | 반짝이는 버튼을 차례로 눌러! 아래가 망가져 보여도 괜찮아! | Press the shining buttons in order. It’s okay if the bottom looks broken! |
| twistTipUp.mp3 | 춤을 두 번 추고 확인해! 안 되면 두 번 더! | Dance twice and check! If not, dance two more! |
| twistTipNext.mp3 | 노란색이 위로 오면 윗줄만 돌려 다음 친구를 데려와! | When yellow is up, turn only the top to bring the next friend! |
| practiceGuideIntro7.mp3 | 노란 꼭짓점을 돌려서 큐브를 같이 완성하자! | Let’s twist the yellow corners and finish the cube together! |
| courseGoal7.mp3 | 노란 꼭짓점이 모두 위를 보면 큐브 완성! | When all the yellow corners face up, the cube is done! |
| courseWhyTwistBring.mp3 | 큐브는 돌리지 말고, 윗줄만 돌려 다음 친구를 데려오자! | Don’t turn the whole cube. Turn only the top to bring the next friend! |
| courseWhyTwistDance.mp3 | 노란색이 위를 볼 때까지 도리도리 춤! 망가져 보여도 멈추지 마! | Wiggle dance until yellow is on top! Don’t stop, even if it looks broken! |
| courseWhyTwistLast.mp3 | 마지막! 윗줄을 돌려 맞추면 완성이야! | Last one! Turn the top to line it up, and it’s done! |
| luckyTitle.mp3 | 우와, 벌써 다 맞았어! | Wow, it’s already solved! |
| luckyNote.mp3 | 마지막 춤도 배울 수 있도록 꼭짓점 두 개를 일부러 돌려 놓자! | To learn the last dance too, let’s twist two corners on purpose! |
| luckyGuide.mp3 | 큐비를 따라 꼭짓점 두 개를 돌려 놓자! | Follow Cubi and twist two corners! |
| courseWhyMixDance.mp3 | 도리도리 춤으로 꼭짓점을 돌려 놓자! | Let’s twist a corner with the wiggle dance! |
| courseWhyMixTurn.mp3 | 윗줄만 돌리자! | Turn only the top! |
| mixDone.mp3 | 다 돌려 놨어! 이제 도리도리 춤으로 완성하자! | All twisted! Now let’s finish with the wiggle dance! |
| practiceGoal8.mp3 | 세 색 조각 자리까지 맞춘 다음, 노란 꼭짓점을 돌려 큐브를 완성해! | Solve up to the three-color spots, then twist the yellow corners to finish! |
| practiceTip8.mp3 | 노란색이 위를 볼 때까지 춤추고, 윗줄만 돌려 다음 친구를 데려와! | Dance until yellow is up, then turn only the top for the next friend! |
| practiceCheck8.mp3 | 노란 면이 전부 노란색인지 확인하자! | Check that the whole yellow side is yellow! |
| practiceSides7.mp3 | 옆면도 모두 한 가지 색이야? | Is every side just one color too? |
| practiceSidesFix7.mp3 | 꼭짓점을 다시 돌려서 완성해 보자! | Let’s twist the corners again and finish! |
| practiceBefore7.mp3 | 먼저 세 색 조각 자리까지 혼자 맞춰 봐! | First solve up to the three-color spots by yourself! |
| practiceNotYet7.mp3 | 아직 세 색 조각이 다 제자리가 아니야! | The three-color pieces aren’t all home yet! |
| practiceStageDone6.mp3 | 세 색 조각 자리 완성! 이제 노란 꼭짓점을 돌려 완성하자! | Three-color spots done! Now let’s twist the yellow corners and finish! |
| courseGraduate.mp3 | 우와! 큐브를 끝까지 완성했어! 친구들을 모두 구했어! | Wow! You finished the whole cube and saved all your friends! |

## 세 색 조각 섬 음성 — 2026-12-03 빙글빙글 춤 레슨 (41개, 한국어 적용 2026-12-03: audios/audio_368~408, 영어 적용 2026-12-04. 지금 녹음할 목록은 docs/audio_todo.md의 링크 문서)
빙글빙글 춤 구호는 오른손 춤 구호(올려·왼쪽 비켜·돌아와·내려)에 '왼쪽 올려!'(cheerLeftRaise)·'왼쪽 내려!'(cheerLeftDown)를 더한다.
| 파일 이름 | 한국어 | English |
|---|---|---|
| courseRescued7.mp3 | 빙빙이를 구했어! | You saved Twirly! |
| coursePuzzle_spotFind.mp3 | 제자리 조각 찾기 | Find the home piece |
| coursePuzzle_swing1.mp3 | 빙글빙글 춤 | Merry-go-round dance |
| coursePuzzle_swingHold.mp3 | 잡고 춤추기 | Hold and dance |
| cheerLeftRaise.mp3 | 왼쪽 올려! | Left up! |
| cheerLeftDown.mp3 | 왼쪽 내려! | Left down! |
| introSpot.mp3 | 이번엔 윗줄의 세 색 조각을 제자리로 보낼 거야! | Now let’s send the top three-color pieces home! |
| introSpotHome.mp3 | 세 색이 둘레 가운데 세 개랑 같으면 제자리야! | A piece is home when its three colors match the three centers around it! |
| introSpotHomeNote.mp3 | 조각이 돌아가 있어도 괜찮아! | It’s okay if the piece is twisted! |
| introSpotHomeMatch.mp3 | 같은 색 가운데를 찾아봐! | Find the center with the same color! |
| introSpotSwap.mp3 | 조각 세 개가 빙글 움직여서 자리를 바꾸면 돼! | Three pieces just need to trade places in a circle! |
| introSpotSwapNote.mp3 | 세 조각이 휙! 옮겨 가는 걸 잘 봐! | Watch the three pieces zoom to new spots! |
| introSwing.mp3 | 세 조각을 빙글 돌려 주는 빙글빙글 춤이야! | This is the merry-go-round dance. It moves three pieces around! |
| introSwingNote.mp3 | 맞는 조각을 앞에 두고 빙글빙글 춤을 춰! | Put the matching piece in front and do the merry-go-round dance! |
| introSpotHold.mp3 | 제자리에 있는 조각을 하나 찾아! | Find one piece that is already home! |
| introSpotHoldNote.mp3 | 그 조각을 오른쪽 앞에 두고 빙글빙글 춤을 춰! | Put it at the front-right and do the merry-go-round dance! |
| introSpotAny.mp3 | 제자리에 있는 조각이 하나도 없으면 어떻게 할까? | What if no piece is home? |
| introSpotAnyNote.mp3 | 아무 데서나 빙글빙글 춤을 한 번 추고 다시 봐! | Do the merry-go-round dance once from anywhere, then look again! |
| spotFindAsk.mp3 | 제자리에 있는 세 색 조각을 눌러 봐! | Tap the three-color piece that is home! |
| spotFindTip.mp3 | 세 색이 둘레 가운데랑 같으면 돼. 돌아가 있어도 괜찮아! | Its colors match the centers around it. Twisted is okay! |
| spotFindRight.mp3 | 찾았어! 여기가 제자리야! | You found it! This is its home! |
| spotFindWrong.mp3 | 그 조각은 둘레 가운데랑 색이 달라! | That piece doesn’t match the centers around it! |
| spotAsk.mp3 | 세 색 조각을 모두 제자리로 보내 봐! | Send all the three-color pieces home! |
| spotAskSwing.mp3 | 반짝이는 세 조각의 자리를 빙글 바꿔 봐! | Move the three shining pieces around! |
| spotRight.mp3 | 세 색 조각이 모두 제자리야! | All the three-color pieces are home! |
| spotAway.mp3 | 앗, 멀어졌어. 되돌려 볼까? | Oops, it moved away. Undo it? |
| spotTipSwing1.mp3 | 반짝이는 버튼을 차례로 눌러! 구호도 같이 해 봐! | Press the shining buttons in order, and say the chants too! |
| spotTipHold.mp3 | 제자리 조각을 오른쪽 앞에 두고 빙글빙글 춤! | Put the home piece at the front-right and do the merry-go-round dance! |
| practiceGuideIntro6.mp3 | 세 색 조각을 같이 제자리로 보내 보자! | Let’s send the three-color pieces home together! |
| courseGoal6.mp3 | 윗줄 세 색 조각 네 개를 모두 제자리로 보내자! | Let’s send all four top three-color pieces home! |
| courseWhySpotHold.mp3 | 제자리 조각이 오른쪽 앞에 오게 큐브를 돌려! | Turn the cube so the home piece is at the front-right! |
| courseWhySpotSwing.mp3 | 이제 빙글빙글 춤! | Now the merry-go-round dance! |
| courseWhySpotAny.mp3 | 제자리 조각이 하나도 없어! 아무 데서나 빙글빙글 춤을 춰 봐! | No piece is home! Do the merry-go-round dance from anywhere! |
| practiceGoal7.mp3 | 옆 색까지 맞춘 다음, 윗줄 세 색 조각을 제자리로 보내! | Match the side colors, then send the top three-color pieces home! |
| practiceTip7.mp3 | 제자리 조각을 오른쪽 앞에 두고 빙글빙글 춤을 춰! | Put the home piece at the front-right and do the merry-go-round dance! |
| practiceCheck7.mp3 | 노란 십자가 그대로인지 먼저 확인하자! | First check that the yellow cross is still there! |
| practiceSides6.mp3 | 옆 색은 그대로고, 세 색 조각이 모두 제자리야? | Are the side colors still matched and all three-color pieces home? |
| practiceSidesFix6.mp3 | 세 색 조각을 다시 제자리로 보내 보자! | Let’s send the three-color pieces home again! |
| practiceBefore6.mp3 | 먼저 옆 색까지 혼자 맞춰 봐! | First match the side colors by yourself! |
| practiceNotYet6.mp3 | 아직 옆 색이 다 안 맞았어! | The side colors aren’t all matched yet! |
| practiceStageDone5.mp3 | 옆 색 완성! 이제 세 색 조각을 제자리로 보내자! | Side colors done! Now let’s send the three-color pieces home! |

## 옆 색 섬 음성 — 2026-12-03 자리 바꾸기 춤 레슨 (33개, 한국어 적용 2026-12-03: audios/audio_335~367, 영어 적용 2026-12-04. 지금 녹음할 목록은 docs/audio_todo.md의 링크 문서)
자리 바꾸기 춤 구호는 오른손 춤 구호(올려·왼쪽 비켜·내려)에 '왼쪽 두 번!'(cheerAwayTwice) 하나만 더한다.
| 파일 이름 | 한국어 | English |
|---|---|---|
| courseRescued6.mp3 | 폴짝이를 구했어! | You saved Hoppy! |
| coursePuzzle_fish1.mp3 | 자리 바꾸기 춤 | Swap places dance |
| coursePuzzle_fishHold.mp3 | 맞춰 보고 춤추기 | Check and dance |
| cheerAwayTwice.mp3 | 왼쪽 두 번! | Left twice! |
| introSide.mp3 | 이번엔 노란 십자의 옆 색을 맞출 거야! | Now let’s match the side colors of the yellow cross! |
| introSideSwap.mp3 | 앞 조각이랑 왼쪽 조각이 서로 자리를 바꾸면 돼! | The front piece and the left piece just need to swap places! |
| introSideSwapNote.mp3 | 두 조각이 휙! 자리를 바꾸는 걸 잘 봐! | Watch the two pieces zoom into each other’s spots! |
| introFish.mp3 | 옆 색 두 개를 바꿔 주는 자리 바꾸기 춤이야! | This is the swap places dance. It swaps two side colors! |
| introFishNote.mp3 | 오른쪽이랑 뒤는 그대로, 앞이랑 왼쪽만 바뀌어! | Right and back stay. Only front and left swap! |
| introSideHold.mp3 | 윗줄을 돌려서 맞는 옆을 두 개 찾아! | Turn the top row to find two sides that match! |
| introSideHoldNote.mp3 | 맞는 두 개를 오른쪽과 뒤에 두고 자리 바꾸기 춤을 춰! | Put the two matching ones at the right and back, then do the swap places dance! |
| introSideAny.mp3 | 맞는 두 개가 마주 보고 있으면 어떻게 할까? | What if the two matching ones face each other? |
| introSideAnyNote.mp3 | 아무 데서나 자리 바꾸기 춤을 한 번 추고 다시 봐! | Do the swap places dance once from anywhere, then look again! |
| sideAsk.mp3 | 옆 색을 가운데랑 똑같이 맞춰 봐! | Match the side colors with the centers! |
| sideAskSwap.mp3 | 반짝이는 두 조각의 자리를 바꿔 봐! | Swap the places of the two shining pieces! |
| sideRight.mp3 | 옆 색 완성! | Side colors done! |
| sideAway.mp3 | 앗, 멀어졌어. 되돌려 볼까? | Oops, it moved away. Undo it? |
| sideTipFish1.mp3 | 반짝이는 버튼을 차례로 눌러! 구호도 같이 해 봐! | Press the shining buttons in order, and say the chants too! |
| sideTipHold.mp3 | 윗줄을 돌려서 맞는 두 개를 찾고 오른쪽과 뒤에 두고 자리 바꾸기 춤! | Turn the top row to find two matches, put them at the right and back, then do the swap places dance! |
| practiceGuideIntro5.mp3 | 옆 색을 같이 맞춰 보자! | Let’s match the side colors together! |
| courseGoal5.mp3 | 노란 십자 옆 색을 가운데랑 똑같이 맞추자! | Let’s make the yellow cross side colors match the centers! |
| courseWhySideTurn.mp3 | 윗줄을 돌려서 맞는 옆을 찾아! | Turn the top row to find matching sides! |
| courseWhySideHold.mp3 | 맞는 두 개가 오른쪽과 뒤에 오게 큐브를 돌려! | Turn the cube so the two matches are at the right and back! |
| courseWhySideSwap.mp3 | 이제 자리 바꾸기 춤! | Now the swap places dance! |
| courseWhySideAny.mp3 | 맞는 두 개가 마주 보고 있어! 아무 데서나 자리 바꾸기 춤을 춰 봐! | The two matches face each other! Do the swap places dance from anywhere! |
| practiceGoal6.mp3 | 노란 십자까지 만든 다음, 옆 색을 가운데랑 똑같이 맞춰! | Make the yellow cross, then match its side colors with the centers! |
| practiceTip6.mp3 | 맞는 두 개를 오른쪽과 뒤에 두고 자리 바꾸기 춤을 춰! | Put the two matching sides at the right and back and do the swap places dance! |
| practiceCheck6.mp3 | 노란 십자가 그대로인지 먼저 확인하자! | First check that the yellow cross is still there! |
| practiceSides5.mp3 | 노란 십자 옆 색이 다 맞았어? | Do all the yellow cross side colors match? |
| practiceSidesFix5.mp3 | 옆 색을 다시 맞춰 보자! | Let’s match the side colors again! |
| practiceBefore5.mp3 | 먼저 노란 십자까지 혼자 만들어 봐! | First make the yellow cross by yourself! |
| practiceNotYet5.mp3 | 아직 노란 십자가 안 됐어! | The yellow cross isn’t done yet! |
| practiceStageDone4.mp3 | 노란 십자 완성! 이제 옆 색을 맞추자! | Yellow cross done! Now let’s match the side colors! |

## 노란 십자 섬 음성 — 2026-12-01 샌드위치 춤 레슨 (27개, 한국어 적용 2026-12-02: audios/audio_305~334, 영어 적용 2026-12-04. 지금 녹음할 목록은 docs/audio_todo.md의 링크 문서)
샌드위치 춤 구호는 2층 섬 구호(기울여·올려·왼쪽 비켜·내려·돌아와·세워)를 그대로 쓴다.
| 파일 이름 | 한국어 | English |
|---|---|---|
| courseRescued5.mp3 | 삐약이를 구했어! | You saved Peep! |
| coursePuzzle_sandwich1.mp3 | 샌드위치 춤 | Sandwich dance |
| coursePuzzle_sandwichDot.mp3 | 가운데만 노란색일 때 | Only the center is yellow |
| introYCross.mp3 | 이번엔 3층 윗면에 노란 십자를 만들 거야! | Now let's make a yellow cross on top of the third layer! |
| introHold.mp3 | 큐브를 바르게 잡는 게 중요해! 큐브의 위쪽을 잘 봐! | Holding the cube the right way is important! Look at the top of the cube! |
| introHoldNote.mp3 | 왼쪽에 노란색이 있고, 내 쪽에는 노란색이 없게 잡아! | Hold it so there is yellow on your left and no yellow on your side! |
| introHoldDot.mp3 | 가운데만 노란색이면 아무렇게나 잡아도 돼! | If only the center is yellow, you can hold it any way! |
| introSandwich.mp3 | 노란 십자를 만들어 주는 샌드위치 춤이야! | This is the sandwich dance that makes the yellow cross! |
| introSandwichNote.mp3 | 십자가 될 때까지 반복해! | Repeat until you get the cross! |
| introDot.mp3 | 가운데만 노란색일 때도 한 번 해볼까? | Let's try it when only the center is yellow, too! |
| introDotTurn.mp3 | 노란색이 왼쪽에는 있고 내 쪽에는 없는 방향으로 돌려야 해! | Turn it so there is yellow on your left and none on your side! |
| introDotHeld.mp3 | 바르게 잡았어! | You are holding it right! |
| introDotGo.mp3 | 이제 계속 샌드위치 춤을 추면 돼! | Now just keep doing the sandwich dance! |
| introDotNote.mp3 | 바로 샌드위치 춤을 시작해! | Start the sandwich dance right away! |
| ycrossAsk.mp3 | 윗면에 노란 십자를 만들어 봐! | Make a yellow cross on top! |
| ycrossRight.mp3 | 노란 십자 완성! | Yellow cross done! |
| ycrossAway.mp3 | 앗, 멀어졌어. 되돌려 볼까? | Oops, it moved away. Undo it? |
| ycrossTipSandwich1.mp3 | 반짝이는 버튼을 차례로 눌러! 구호도 같이 해 봐! | Press the shining buttons in order, and say the chants too! |
| ycrossTipDot.mp3 | 가운데만 노란색이면 바로 샌드위치 춤을 시작해! | Only the center is yellow? Start the sandwich dance right away! |
| practiceGuideIntro4.mp3 | 노란 십자를 같이 만들어 보자! | Let's make the yellow cross together! |
| courseGoal4.mp3 | 윗면에 노란 십자를 만들자! | Let's make a yellow cross on top! |
| courseWhyShapeTurn.mp3 | 큐브를 돌려서 왼쪽은 노랑, 내 쪽은 노랑이 아니게 잡아! | Turn the cube: yellow on the left, no yellow on your side! |
| courseWhyShapeDot.mp3 | 가운데만 노란색이야! 바로 샌드위치 춤! | Only the center is yellow! Start the sandwich dance right away! |
| courseWhyShapeHeld.mp3 | 바르게 잡았어! 이제 계속 샌드위치 춤을 춰! | You are holding it right! Now keep doing the sandwich dance! |
| practiceGoal5.mp3 | 2층까지 만든 다음, 윗면에 노란 십자를 만들어! | Make the second layer, then a yellow cross on top! |
| practiceTip5.mp3 | 왼쪽은 노랑, 내 쪽은 노랑이 아니게 잡고 샌드위치 춤을 춰! | Yellow on the left, no yellow on your side, then the sandwich dance! |
| practiceCheck5.mp3 | 노란 십자가 됐는지 확인하자! | Let's check the yellow cross! |
| practiceBefore4.mp3 | 먼저 혼자 2층까지 만들어 봐! | First, make the second layer by yourself! |
| practiceNotYet4.mp3 | 아직 2층이 안 됐어! | The second layer isn't done yet! |
| practiceStageDone3.mp3 | 2층 완성! 이제 노란 십자야! | Second layer done! Now the yellow cross! |

## 조각 이름 바꾸기 — 2026-11-29 (다시 녹음 + 새 음성)
모서리 → 두 색 조각, 꼭짓점 → 세 색 조각, 가운데 조각 → 한 색 조각, 집 → 제자리로 바꾸면서 이미 녹음된 대사가 달라졌습니다. 아래 파일을 새 대사로 다시 녹음해 같은 이름으로 덮어쓰면 됩니다. 다시 녹음하기 전까지는 옛 녹음(옛 이름)이 그대로 나옵니다. 2층 섬 대사는 위 표를 새 이름으로 고쳐 두었습니다.

### 다시 녹음 (한국어 32개 · 영어 31개, ✔ 표시가 있는 쪽만 다시 녹음)
| 파일 이름 | 한국어 | English |
|---|---|---|
| introCenter.mp3 | ✔ 가운데에 있는 한 색 조각은 그 면의 대장이야! | ✔ The one-color piece in the middle is the boss of its side! |
| introEdge.mp3 | ✔ 색이 두 개라서 두 색 조각이야! | ✔ Two colors, so it is a two-color piece! |
| introCorner.mp3 | ✔ 색이 세 개라서 세 색 조각이야! | ✔ Three colors, so it is a three-color piece! |
| introCornerNote.mp3 | ✔ 세 색이 붙어서 같이 다녀. 큐브 구석마다 하나씩, 모두 8개 있어. | ✔ Three colors stuck together, moving together. There is one in every corner, 8 in all. |
| introHome.mp3 | ✔ 조각마다 제자리가 있어! | ✔ Every piece has its own spot! |
| introHomeNote.mp3 | ✔ 조각의 색이 옆이랑 똑같아지는 곳이 제자리야. | ✔ A piece's own spot is where its colors match the colors next to it. |
| courseQuiz0.mp3 | ✔ 두 색 조각 찾기 | ✔ Find two-color pieces |
| courseQuiz1.mp3 | ✔ 세 색 조각 찾기 | ✔ Find three-color pieces |
| courseQuiz2.mp3 | ✔ 두 색 조각 제자리 찾기 | ✔ Where does it belong? |
| introLayer.mp3 | ✔ 이번엔 흰색이 있는 세 색 조각 4개를 아래에 넣어서 1층을 완성할 거야! | Now let's finish the bottom layer! |
| introLayerNote.mp3 | ✔ 흰 십자 사이사이에 넣으면 1층 완성! 옆 첫 줄 색도 맞아. | ✔ Put the four three-color pieces with white between the cross pieces. The first row on each side matches too! |
| introCornerDance1.mp3 | ✔ 세 색 조각을 쏙 넣는 마법 동작이 있어. 이름은 오른손 춤! | Let's learn the right-hand dance! |
| introCornerHand.mp3 | 오른손으로 오른쪽 줄을 올렸다 내리는 춤이야! | Your right hand lifts the right side up and down! |
| introCornerDance1Note.mp3 | ✔ 초록색이 있는 세 색 조각이 어떻게 움직이는지 잘 봐! | ✔ If the three-color piece is right above the spot to fill and white faces right, one dance pops it in! |
| introCornerBring.mp3 | ✔ 세 색 조각이 다른 곳에 있으면 윗면을 돌려서 데려와! | ✔ If the three-color piece is somewhere else, turn the top to bring it over! |
| cornerAsk.mp3 | ✔ 반짝이는 세 색 조각을 하늘색 자리에 넣어 봐! | ✔ Put the shiny three-color piece into the sky-blue spot! |
| cornerTipDance1.mp3 | ✔ 세 색 조각이 넣을 자리 바로 위에 있어. 반짝이는 버튼을 차례로 눌러 오른손 춤을 춰 봐! | ✔ The three-color piece is right above the spot to fill. Press the shining buttons in order to do the right-hand dance! |
| cornerTipBring.mp3 | ✔ 윗면을 돌려서 세 색 조각을 넣을 자리 위로 데려온 다음에 춤을 춰! | ✔ Turn the top to bring the three-color piece above the spot to fill, then dance! |
| cornerRight.mp3 | ✔ 세 색 조각이 쏙 들어갔어! | ✔ The three-color piece popped in! |
| cornerAway.mp3 | ✔ 앗, 세 색 조각이 멀어졌어. 되돌려 볼까? | ✔ Oops, the three-color piece moved away. Undo? |
| courseGoal2.mp3 | ✔ 이 세 색 조각을 하늘색 자리에 넣을 거야! | ✔ Let's put this three-color piece into the sky-blue spot! |
| courseGoalStuck2.mp3 | ✔ 이 세 색 조각이 자리에 거꾸로 끼어 있어! 꺼냈다가 다시 넣자! | ✔ This three-color piece is stuck in its spot the wrong way! Let's take it out and put it back! |
| courseWhySetupAbove.mp3 | ✔ 윗면을 돌려서 세 색 조각을 넣을 자리의 바로 위로 데려가자! | ✔ Turn the top to bring the three-color piece right above the spot to fill! |
| courseWhyTurnStuck.mp3 | ✔ 잘못 끼인 세 색 조각을 오른쪽 앞으로 돌리자! | ✔ Turn the stuck three-color piece to the front-right! |
| courseWhyCornerStuck.mp3 | ✔ 오른손 춤 한 번으로 세 색 조각을 위로 꺼내자! | ✔ One right-hand dance pulls the three-color piece out! |
| quizFindEdge.mp3 | ✔ 그림의 두 색 조각을 찾아서 눌러 봐! | ✔ Find and tap the two-color piece in the picture! |
| quizFindCorner.mp3 | ✔ 그림의 세 색 조각을 찾아서 눌러 봐! | ✔ Find and tap the three-color piece in the picture! |
| quizWhere.mp3 | ✔ 그림 속 조각의 제자리를 찾아 눌러 봐! | ✔ Find the spot where the piece belongs and tap it! |
| quizWhereWrong.mp3 | ✔ 반짝이는 자리가 제자리야. 눌러 봐! | ✔ It belongs in the shining spot. Tap it! |
| practiceGoal1.mp3 | ✔ 노란색 가운데에 흰 꽃잎 4개를 모아 꽃을 만들어! | ✔ Gather 4 white petals around the yellow center to make a daisy! |
| practiceGoal3.mp3 | ✔ 흰 십자 모양을 만들고, 흰색이 있는 세 색 조각 4개를 아래층에 넣어! | ✔ Make the white cross, then put the 4 three-color pieces with white in the bottom layer! |
| practiceTip1.mp3 | ✔ 흰 꽃잎을 찾아 노란 면으로 올려. 이미 꽃잎이 있으면 윗면을 돌려봐! | ✔ Find a white petal and bring it up to the yellow face. If a petal is already there, turn the top! |
| practiceTip3.mp3 | ✔ 세 색 조각을 넣을 자리 위로 데려와서 쏙 들어갈 때까지 오른손 춤을 춰! | ✔ Bring the three-color piece above the spot to fill and do the right-hand dance until it pops in! |
| practiceStageDone1.mp3 | ✔ 흰 십자 완성! 이제 세 색 조각을 넣어서 1층을 만들자! | ✔ White cross done! Now let's put in the three-color pieces to make the first layer! |

### 새로 녹음 (8개, 한국어·영어 모두)
| 파일 이름 | 한국어 | English | 언제 |
|---|---|---|---|
| introHomeMatch.mp3 | 흰색은 흰색 옆, 빨강은 빨강 옆! 딱 맞지? | White next to white, red next to red! A perfect match! | 제자리 소개에서 같은 색 짝이 반짝일 때 |
| introCount1.mp3 | 하나! | One! | 조각 소개에서 칸을 하나씩 셀 때 |
| introCount2.mp3 | 둘! | Two! | 〃 |
| introCount3.mp3 | 셋! | Three! | 〃 |
| quizHomeRight.mp3 | 맞아, 여기가 제자리야! | Yes, it belongs right here! | 제자리 찾기를 맞힌 직후 (2026-12-03 빠진 것 발견, 2026-12-04 적용) |
| quizHomeMatch.mp3 | 조각 색이 가운데 색이랑 똑같지? | Do the piece's colors match the center colors? | 제자리 찾기를 맞힌 뒤 |
| friendKind1.mp3 | 한 색 친구야! | A one-color friend! | 친구를 구한 뒤 글자만, 음성은 재생 안 함 (뱅글이) |
| friendKind2.mp3 | 두 색 친구야! | A two-color friend! | 친구를 구한 뒤 글자만, 음성은 재생 안 함 (모모·토토·콩콩) |
| friendKind3.mp3 | 세 색 친구야! | A three-color friend! | 친구를 구한 뒤 글자만, 음성은 재생 안 함 (꼬꼬) |

### 빈자리 → 넣을 자리·꽃잎 없는 자리 (2026-11-29 추가로 다시 녹음)
| 파일 이름 | 한국어 | English |
|---|---|---|
| introPetalBusy.mp3 | ✔ 올릴 자리에 이미 꽃잎이 있으면 윗면을 돌려봐! | |
| introPetalBusyNote.mp3 | ✔ 꽃잎 없는 자리가 오면 그때 올려. 그래야 있던 꽃잎이 떨어지지 않아! | ✔ Lift it when a petal-free spot comes. That way no petal falls off! |
| petalTipBusy.mp3 | ✔ 올릴 자리에 꽃잎이 있으면 먼저 윗면을 돌려서 꽃잎 없는 자리를 만들어! | |
| introCornerBringNote.mp3 | ✔ 넣을 자리는 늘 오른쪽 아래에 두고 잡아! | ✔ Always hold the spot to fill at the bottom right! |
| courseWhyPetalBusy.mp3 | ✔ 올릴 자리에 꽃잎이 있으니까 윗면을 돌려서 꽃잎 없는 자리를 만들자! | ✔ A petal is in the way, so turn the top to make a petal-free spot! |
| courseWhyTurnSlot.mp3 | ✔ 넣을 자리를 오른쪽 앞으로 돌리자! | ✔ Turn the spot to fill to the front-right! |

- 2026-11-29: 위 표 한국어 47개를 새로 녹음해 교체함(audios/추가 → audios/audio_201~247, public/voice/<키>.mp3). 영어 음성은 아직 옛 녹음.
- 2026-11-30: 1층 introCornerDance1("세 색 조각을 쏙 넣는 마법 동작이 있어. 이름은 오른손 춤!") 한국어를 새로 녹음해 교체함(audios/audio_299). 영어 음성은 새 문장으로 아직 녹음 전.
- 2026-12-01: 한국어 5개 적용(audios/audio_300~304): coursePuzzle_bring·coursePuzzle_dance1·coursePuzzle_danceMore(1층 레벨 이름 '오른손 춤' 붙임), courseSoonTap, introCornerHand(오른손으로 오른쪽 줄을 올렸다 내리는 춤이야!).
- 2026-12-02: 노란 십자 섬 한국어 30개 적용(audios/audio_305~334 → public/voice/<키>.mp3). 영어는 아직 녹음 전.
- 2026-12-03: 옆 색 섬 33개(audios/audio_335~367)·세 색 조각 섬 41개(audios/audio_368~408) 한국어 적용. 영어는 아직 녹음 전.
- 2026-12-04: 영어 248개(새로 208·교체 40, 원본 audios/en/audio_197~444)와 한국어 quizHomeRight(audios/audio_455) 적용. 교체 전 영어 원본 40개는 audios/en/사용안함/. 위 이력의 '영어는 녹음 전'은 모두 해소. 영어가 없는 키는 소리로 틀지 않는 editSolving·homeGo·guideBNote·friendKind1~3뿐.
- 2026-12-04: 영어 daisy·1층 대사 6개 다시 녹음해 교체(audios/en/audio_445~450, 옛 원본은 audios/en/사용안함/). 화면 영어 74개를 녹음 문장에 맞춤(잘린 introCenterNote·practiceTip2 끝부분은 2026-12-04 정우 님이 듣고 일치 확인). 화면과 녹음이 일부러 다른 대사는 버튼·숫자·긴 설명 13개뿐. 위 표의 English 열 일부는 옛 문장이며 지금 문장은 src/i18n이 기준.
