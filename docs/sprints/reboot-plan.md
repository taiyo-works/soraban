# 再企画のスプリント計画（Sprint 49〜66）

> 状態: 案（2026-11-29、planner 作成。ユーザーの承認待ち）。実装はしていない。
> 最上位の前提: `docs/planning/2026-11-29-reboot-decisions.md`。仕様: `docs/spec.md`（2.0）。
> 契約を書いたもの: `sprint-49.md`（デザインの見本）、`sprint-50.md`（A 案の骨格）。51 以降は、この表の粒度の予定で、着手の前に planner が契約を書く。
> 旧計画（Sprint 37〜48、19-2・19-3、20〜36 の仮番号）は材料として参照するだけで、そのまま実施しない（`README.md` の索引に注記）。

## 0. 読みの前提

- ユーザーの指示の読み方は `docs/spec.md` §0 に置いた。とくに「非行の通報」は「飛行の通報」と読み、DIPS の通報 API（FPR）だけを扱う。許可・承認の申請は扱わない。
- 番号は既存と衝突しないよう 49 から振った。20〜36 は旧 `ops-completion-plan.md` の仮番号で、使わない。
- 1 PR は 1 つの意図。枝番（50-1 など）は PR の単位。
- 「大きさ」は S（1〜2 日）、M（3〜5 日）、L（1 週超。枝番に分ける）の見立て【推測】。

## 1. 現状（2026-11-29 に数えた）

| 項目 | 値 | 出どころ |
|---|---|---|
| 運航管理の画面（`page.tsx`） | 46（`/ops` 配下）＋公開の `/` | `apps/web/src/app` を数えた |
| メニュー | 下タブ 5（ホーム・計画・点検・日誌・登録）、左メニュー 6（＋判定） | `components/ops/ops-nav-model.ts` |
| 計画の画面のタブ | 計画・通報・当日・日誌（Sprint 17-1） | `sprint-17.md`、`plan-frame.tsx` |
| `data-testid` の基準 | 1,877 件（下限）、ハッシュで固定 | `testids-baseline.test.ts`、`docs/evaluations/sprint-17-testids-baseline.txt` |
| 公開側の静的な `data-testid` | 約 99（`components/*.tsx`・`app/page.tsx`・`components/ui` の文字列のもの。式のものは数えていない） | grep で数えた |
| 公開側の E2E | 25 ファイル。うち `/` を開くもの 20 | `e2e/*.spec.ts` |
| 運航管理の E2E-DB | 24 ファイル | `e2e/ops-db/*.spec.ts` |
| マイグレーション | 0001〜0018 | `packages/db/migrations` |
| 範囲（19-1a〜c） | 型・保存・DIPS の形式は実装済み。画面（19-2・19-3）は未着手 | `sprint-19.md` |
| 確認の記録 | `approved`／`returned`、自己確認の印つき。通報の前の必須の関門は無い【推測。コードの読みで、通報の記録が確認を条件にしている箇所を見つけていない】 | `0011`、`report-logic.ts` |
| 画面の長さ・操作数 | 未測定（37-2 は未実施） | `usability-standard.md` §9 |

## 2. 全体の順序

```
DIPS API の利用申請（ユーザー本人が提出。D3）──────────────────────────────┐
                                                                         │最大 1 か月程度
49 見本 → 50 骨格 → 51 配色 → 52 編集の試作 → 53 飛行のカード → 54 確認を必須に │
   → 55 今日 → 56 地図とレイヤー → 57 範囲の編集 → 58 段階1 → 59 段階3（手動）   │
   → 60 現場（段階4〜6） → 61 台帳と期限 → 62 様式 → 63 飛行の一覧              │
   → 64 DIPS 接続の部品（模擬の DIPS で） ─────────────────────────────────────┴→ 65 検証環境で通報を送る
   → 66 総点検と社内の試用
```

- 直列で進める（CLAUDE.md の標準フロー）。DIPS API の利用申請は開発と並べて、ユーザーが今すぐ出す。
- クライアント ID を待つ間（最大 1 か月程度【確認】ガイドライン p5）に、49〜64 を進める。64 は本物の DIPS に触れず、ガイドラインに書かれた範囲で模擬の認証サーバーを立てて接続の部品を作る。65 だけがクライアント ID を要する。
- 本番の通知は検証環境の確認の後で、時期は読めない。本番の接続は 65 の後に別スプリントで扱う。

## 3. スプリントの一覧

| 番号 | 目的 | 大きさ | 依存 | 担当の流れ | 主に触るもの | 旧計画からの材料 |
|---|---|---|---|---|---|---|
| **49** | デザインの見本（今日・飛行・地図の 3 画面、V1 の値、ヘッダー）。designer の設計フェーズ。アプリのコードは変えない | M | なし | designer → ユーザーの承認 | `docs/design/reboot/`（新） | `design-system.md`、`ops-core-ui/` |
| **50-1** | A 案の骨格: メニュー 4 つ（今日・飛行・地図・台帳）、56px のヘッダーの構造、`/ops/map` の枠 | M | 49 の承認（構造だけ。色は 51） | generator → designer → evaluator | `ops-nav-model.ts`・`ops-nav.tsx`・`ops-frame.tsx`、`app/ops/map/`（新） | 38-1 |
| **50-2** | `/` を入口に（未ログインはログイン、ログイン済みは今日）。公開の判定画面を外し、旧画面を社内限定に移す。公開側 E2E の移し替え | M | 50-1 | generator → reviewer → evaluator | `app/page.tsx`、`app/ops/check/`（新・仮）、`e2e/*.spec.ts`、`playwright*.config.ts` | 38-2、18-1 |
| 51 | 配色 V1 のトークン（墨・青・状態色、暗い表示の除去）とヘッダーの見た目。期待値の置き換え | M | 49 の承認、50 | generator → designer → evaluator | `soraban-tokens.css`、`design-tokens.test.ts`、`globals.css` | 16-1・16-2 |
| 52 | 範囲の編集の試作: 自作と Terra Draw を、スマホ（375 幅・タッチ）で比べる。本体には入れない | S | 50 | generator（試作）→ evaluator（実操作）→ ユーザーの判断（依存の追加） | `docs/design/reboot/map-editor-trial/`、試作用の隔離した画面 | 19 §3.5 |
| 53-1 | 飛行のカード: 6 段階の導出の純粋関数と、カードの表示（読み取り） | M | 51 | generator → designer → evaluator | `lib/flight-stages.ts`（新）、`plans/[id]/page.tsx` | 17-2 の主画面 |
| 53-2 | 旧タブ（計画・通報・当日・日誌）をカードの段階へ統合。識別子と E2E の移し替え | M | 53-1 | generator → designer → evaluator | `plan-frame.tsx`、`plans/[id]/*` | 17-1 |
| 54 | 運航管理者の確認を必須に（承認の前は段階 3 の主操作を出さない、差し戻し、サーバーでも拒否） | M | 53 | generator → **reviewer（必須）** → evaluator | `report-logic.ts`、通報の API、`flight-stages.ts` | 12a |
| 55 | 今日（対応が必要な事項、今日の飛行のカード、＋ 飛行を作る、期限の枠） | M | 53・54 | generator → designer → evaluator | `app/ops/page.tsx`、`today-ui.tsx` | 38-1 |
| 56-1 | 地図とレイヤー: 背景 3 種、重ねる 5 種のオン・オフ、プリセット、最後の選択を覚える | M | 52 の結論、51 | generator → designer → evaluator | `app/ops/map/`、`components/ops/map/*`（新）、`regulation-map-layers.ts` の再利用 | 19-2a、45 |
| 56-2 | 区域のシート（名前・根拠・確認日）、未収録・未確認の表示、自社の飛行の層 | M | 56-1 | generator → reviewer（文言）→ designer → evaluator | 同上 | 45 |
| 57-1 | 範囲を描く（多角形・円・経路）と取り消し・やり直し。経路は幅から多角形へ | M | 56-1 | generator → reviewer → designer → evaluator | `components/ops/map-editor/*`（新）、`@soraban/geo` | 19-2b |
| 57-2 | 頂点を直す（ドラッグ・中点で追加・削除・矢印キー・座標の一覧）。スマホの長押しと拡大表示 | M | 57-1 | 同上 | 同上 | 19-2c |
| 57-3 | 自己交差の警告、DIPS の形式に合わない範囲の止め、前回の範囲・よく使う場所 | M | 57-2 | 同上 | 同上、`validate` | 19-2d |
| 58 | 段階 1 の入力（範囲・日時・機体・操縦者・特定飛行の種類・高度、複製、テンプレート、判定の参考 1 行） | M | 57 | generator → reviewer → designer → evaluator | 計画の作成・訂正、マイグレーション 0019（テンプレート） | 40 |
| 59 | 段階 3（API の前）: DIPS の入力順の表示とコピー、受付番号の記録、範囲の地図と頂点の一覧 | M | 54・57 | generator → reviewer → designer → evaluator | 通報の作業台、`report-parts.tsx` | 19-3a、13 |
| 60-1 | 段階 4・5: 飛行前点検と、離陸・着陸の現場画面（V1、メニューなし、大きな文字） | M | 53 | generator → designer → evaluator | `field-client.tsx`、点検 | 14・15・16-2 |
| 60-2 | 段階 6: 飛行後点検と飛行記録、日誌への反映 | M | 60-1 | 同上 | 同上 | 14 |
| 61 | 台帳と期限（機体・操縦者・許可書の控え・保険、60 日前から今日へ） | M | 55 | generator → reviewer → designer → evaluator | `/ops/more` 配下、マイグレーション（保険・機体の期限） | 39 |
| 62 | 様式 1・2 の PDF（A4 横）と CSV | M | 60-2 | generator → designer → evaluator | `/ops/more` の様式の出力 | 43-1・44 |
| 63 | 飛行の一覧（予定と過去、日付と段階で絞る） | S | 53 | generator → designer → evaluator | `app/ops/plans/page.tsx` | — |
| 64 | DIPS 接続の部品（OIDC の認可コードの流れ、トークンの扱い、通報の整形の結合）。模擬の認証サーバーと模擬の API だけで検証 | M | 59 | generator → **reviewer（必須）** → evaluator | `packages/dips`（アダプタ）、`app/api/ops/dips/*`（新） | 13 |
| 65 | 検証環境で通報を送る（本人の DIPS ログイン、最終確認、受付番号の自動記録） | L（65-1 接続・65-2 送信） | 64、**クライアント ID の通知** | generator → **reviewer（必須）** → evaluator（検証環境だけ） | 同上 | 13 |
| 66 | 総点検と社内の試用の準備（台本 T1〜T12 を新しい画面で書き直して通す、点検表の全画面採点） | M | 63（65 を待たない） | evaluator → generator（修正）→ designer | E2E、`usability-standard.md` | 37・48 |

### 3.1 その後（P2・P3。番号は仮で、着手の前に振り直す）

| 仮番号 | 内容 | 優先 |
|---|---|---|
| 67 | DIPS の飛行禁止エリア（緊急時用務空域を含む）と他者の飛行計画をレイヤーに | P2（65 の後） |
| 68 | 日の出・日没、天気・風 | P2 |
| 69 | 様式 3 | P2 |
| 70 | 判定（区域のタップの説明と、段階 1 の参考 1 行の作り直し） | P3 |
| 71 | KML の読み込み・書き出し、機体の QR、DJI のログの取り込み | P3 |

本番の DIPS への接続は、本番の通知が来てから別に計画する。

## 4. 同じファイルを触るスプリントの衝突

| ファイル | 触るスプリント | 扱い |
|---|---|---|
| `ops-nav-model.ts`・`ops-nav.tsx`・`ops-frame.tsx` | 50-1、51、55 | 直列なので衝突しない。51 は見た目だけ |
| `app/page.tsx` と公開側 E2E | 50-2 だけ | 50-2 の中で完結させる |
| `soraban-tokens.css`・`design-tokens.test.ts` | 51、以降の designer | 51 より前に値を変えない（49 は文書と静的な見本だけ） |
| `plans/[id]/*`・`plan-frame.tsx` | 53、54、58、59、60 | 53 で段階の枠を作り、以降は段階の中身だけを触る |
| 地図の部品 | 52（試作・隔離）、56、57、59 | 52 の試作は本体から import しない。56 で本体の部品を作る |
| `report-logic.ts`・通報の API | 54、59、64、65 | 54 の関門を 59 以降が前提にする |

## 5. 横断の決まり（全スプリントの契約に入れる）

- **識別子と E2E の移し替え**: 画面を作り直して `data-testid` が消える・名前が変わるときは、契約の「移し替え」の表に、旧の識別子 → 新の識別子（または同じ強さの検査）を書く。識別子の基準は `node scripts/testids.mjs --write --reason "…"` でだけ書き直し、`testids-baseline.test.ts` の件数とハッシュを同じコミットで意図して更新し、対応表を `docs/evaluations/sprint-<番号>-testid-map.md` に残す。E2E の期待値を直すときは `docs/evaluations/sprint-<番号>-test-changes.md` に「元の意図・移した先・弱めていない理由」を書く。
- **寸法・状態・文言の検査**を新しい画面に当てる（`expectTapTargets`・`expectFontSize`・`expectControlFontSize`・`expectContrast`、禁止語・用語集の走査）。
- **端末**: 新しい画面で、氏名・技能証明書番号・座標・備考の文字列が localStorage・IndexedDB・Cache に入らないことを E2E で走査する（レイヤーの選択だけは認める）。
- **変えないもの**: 既存のマイグレーション、`ENGINE_VERSION`、証跡 ID、`evidence_log`。本番の DB・Neon・Vercel・DIPS に触れない。
- 検証の手順は `docs/runbooks/local-verification.md`（空の DB から、既知の不安定なテストの切り分け）。

## 6. DIPS API の利用申請（開発の外で、今やること）

| 手順 | 誰が | 状態 |
|---|---|---|
| 申請書の書き方の案と手順を用意する | fact-checker（`docs/references/dips-api-application-draft.md`、`docs/dips-api-application/`） | 作業中（planner は触れていない） |
| 利用規約を読んで同意する、申請書を出す | ユーザー本人 | 未 |
| クライアント ID の通知を待つ（最大 1 か月程度） | — | — |
| 検証環境の設定通知書を受け取り、65 の契約に確認ポイントを写す | オーケストレーター → planner | 未 |

申請書に書く redirect_uri（コールバックの URL）は 64 の設計と関わる。申請書の記入項目は※要再確認（Excel の中身は確かめていない）。決まっていない値を仮で書かないよう、fact-checker の案と突き合わせる。

## 7. ユーザーに聞くこと（推奨で進めてよいものは確定扱い）

| # | 質問 | 推奨 | 推奨で進めた場合 |
|---|---|---|---|
| Q1 | 決定書の役割「管理者」を、DB に新しい役割として足すか | **足さない。運航管理者（`manager`）が兼ねる**。社内 10 名以内で、メンバーの管理はすでに運航管理者の権限【確認】`0004` | マイグレーションを増やさない。画面の表記は「運航管理者」 |
| Q2 | 運航管理者が自分の飛行を確認する（自己確認）ことを認めるか | **認めて、カードと記録に「自己確認」と出す**。運航管理者が自分で飛ぶ日がある前提【推測】。認めないと、運航管理者が 2 人以上いないと飛べない | 54 の契約で、自己確認を記号と文字で示す |
| Q3 | 公開の `/` から外す判定画面を、どうするか | **社内限定の `/ops/check`（仮）に移し、メニューに出さず地図から入る形で残す。P3（70）で作り直すときに消す**。判定のエンジン・データ・既存の E2E の検査を弱めずに済む | 50-2 で移す。公開側 E2E は移した先で同じ検査を通す |

## 8. 確認できていないこと

- 画面の長さ・操作数の現状（未測定。49 の見本と 50 の評価で、変更前の値を撮っておく）。
- 地理院タイルの利用条件・出典の表記（※要再確認。fact-checker に回す）。
- Terra Draw の円の持ち方（中心＋半径）、取っ手の当たり判定・キーボード操作を変えられるか（52 で試す）。
- 経路を直した多角形の DIPS での受理（65 の検証環境で）。
- Neon Auth の Google ログインの社内運用（招待の手順）は既存のまま動くと見ているが、10 名の運用で確かめていない【推測】。

## 9. オーケストレーターへの申し送り

- 49 と 50 の契約を承認に回す。51 以降は、この表の承認だけを取り、契約は着手の前に planner へ依頼する。
- `docs/design/usability-standard.md` の台本 T1〜T12 と §1 の「ホーム」などの語は旧画面が前提。書き直しは 66 で行う（それまでは基準 U-1〜U-12 と §2 の下限だけを引く）。
- `CLAUDE.md` の不変条件 1・6 は改定済みで、本計画と食い違いはない。
- `docs/sprints/ops-completion-plan.md` と `drone-ops-integration-roadmap.md` の冒頭に「再企画で作り直し」の注記を入れるかは、オーケストレーターの判断に任せる（planner は README の索引にだけ書いた）。
