# Sprint 50: A 案の骨格（メニュー 4 つ、ヘッダーの構造、`/` を入口に）

> 状態: 契約の案（2026-11-29 作成、2026-12-17 に main の v4 マージ後〈`d474d4f`〉へ更新。承認済み（2026-12-17、NORI が推奨どおりに承認））。「今」の列は 2026-12-17 に数えた。
> 前提: `docs/planning/2026-11-29-reboot-decisions.md`（D1 A 案）、`docs/spec.md` §4・§6.2、`reboot-plan.md`。
> 依存: Sprint 49 の承認（メニューの語と印、ヘッダーの配置、寸法）。**色は変えない**（51 で行う）。
> PR は 2 本: **50-1**（メニューとヘッダーの構造、`/ops/map` の枠）→ **50-2**（`/` の入口と、公開の判定画面の移設）。

## 0. 要点

- 運航管理の 1 段目を「今日・飛行・地図・台帳」の 4 つにし、ヘッダーを 56px の帯の構造にする。
- `/` は入口にする。未ログインはログイン、ログイン済みは今日へ。公開の判定画面は外す。
- 中身の画面（飛行のカード、今日の作り直し、地図）は後のスプリント。ここでは枠と道筋だけを変え、既存の画面と検査を壊さない。

## 1. 50-1 メニューとヘッダーの構造

### 1.1 変えること

| 項目 | 今【確認】（2026-12-17、Sprint 16-F の後） | 50-1 の後 |
|---|---|---|
| 下タブ（<1024px） | ホーム・計画・日誌・機体と書類（4。`BOTTOM_TABS`） | 今日・飛行・地図・台帳（4） |
| 左メニュー（PC） | ホーム・計画・日誌・機体と書類、区切りの下に「調べる」の判定（5。`SIDE_ITEMS`・`NAV_GROUPS`）。子項目は日誌の下に飛行記録・点検・事故・ヒヤリハット（3）、機体と書類の下に機体・操縦者・許可・承認・地点（4）（`NAV_CHILDREN`） | 今日・飛行・地図・台帳（4）。区切りと判定の項目は無し。台帳の子項目に、今の 7 つ（日誌の 3 つと機体と書類の 4 つ）と「日誌」を置く。並べ方（区切りの見出しの有無）は 49 の決定に従う |
| URL | ホーム `/ops`、計画 `/ops/plans`、日誌 `/ops/journal`、機体と書類 `/ops/more` | 変えない。今日 `/ops`、飛行 `/ops/plans`、台帳 `/ops/more`。地図 `/ops/map` を新設。`/ops/journal` ほかの URL と画面は残す |
| 台帳の画面（`/ops/more`） | 見出し「機体と書類」、行は機体・操縦者・許可・承認・よく使う地点（`more-link-${m.id}`）と、利用者・このアプリについて | 見出し「台帳」。行に「日誌」「飛行記録」「点検の記録」「事故・ヒヤリハット」を足す（同じ式 `more-link-${m.id}` で `more-link-journal`・`more-link-flights`・`more-link-inspections`・`more-link-incidents`）。スマホではここが日誌・点検への入口になる |
| 現在地の判定（`currentNavKey`） | 日誌の系統（`/ops/flights`・`/ops/journal`・`/ops/inspections`・`/ops/incidents`）は「日誌」、`/` は「判定」 | 日誌の系統は「台帳」、`/ops/map` は「地図」。`/` の扱いは 50-2 で入口に変わるまで、どの項目も現在地にしない |
| ヘッダー | PC 56px（`h-14`）、スマホ 48px（`max-lg:h-12`）、地は `bg-sb-base`、下に 1px の線。スマホは左に「そらばん 運航管理」（`ops-brand-mark`）、右に利用者メニュー。PC は利用者メニューだけ（ロゴは左メニューの `ops-logo`） | 両方 56px の帯、下に 1px の線。PC は左にロゴの印と「そらばん」、右に未送信の件数（0 件は出さない）とアカウント。スマホは左に戻ると画面名（今日だけロゴ）、右に未送信とアカウント。現場の画面は今のまま（メニューを出さない）。**色は変えない**（白い帯にするのは 51） |
| `/ops/map` | 無い | 枠だけ。見出し「地図」と「地図は準備中です。」の 1 行、「＋ 飛行を作る」（`/ops/plans/new` へ）。MapLibre を読み込まない |

DIPS との接続の状態の表示は、49 の決定に従う（出さない場合は何も置かない）。判定への入口は、50-1 の間はホームの判定のピル（`judge-pill-here`・`judge-pill-search`。`/?start=…`）と現場の「地点を判定する」（`lib/ops-field.ts`）だけになる。付け替えは 50-2。

### 1.2 識別子の移し替え

| 旧 | 新 | 扱い |
|---|---|---|
| `nav-today`（ホーム） | `nav-today`（今日） | 名前を残す。語だけ「今日」に |
| `nav-plans`（計画） | `nav-plans`（飛行） | 名前を残す。語だけ「飛行」に |
| `nav-more`（機体と書類） | `nav-more`（台帳） | 名前を残す。語だけ「台帳」に。`sprint16-f-db` R-3 は「機体と書類」が 2 行になる場合を測っている。語が短くなっても検査の意図（下部ナビの高さと本文の末尾の余裕）は残して測る |
| `nav-verdict`（判定。左メニューだけ） | なし | メニューから外す。参照は 5 ファイル 12 か所（`sprint11-db`・`sprint12c-db`・`sprint12h-pr3-db`・`sprint12g-1b-fix-db`・`sprint16-f-db`）。「判定の画面へ入れる」意図はホームの判定のピルの経路へ（50-2 で移設先へ）、「メニューの項目数」の意図は新しい 4 項目の検査へ移す |
| `nav-journal`（下タブ・左メニューの 1 段目） | 左メニュー（PC）の台帳の子 `nav-journal`、台帳の行 `more-link-journal`（新） | 名前は左メニューの子として残す。参照は 6 ファイル 16 か所（上の 5 つと `sprint12e-db`）。スマホで下タブを押していた操作は、台帳の行から入る操作に移す |
| `nav-inspections`・`nav-flights`・`nav-incidents`（左メニューの日誌の子） | 左メニューの台帳の子（同じ名前）、台帳の行 `more-link-inspections`・`more-link-flights`・`more-link-incidents`（新） | 名前を残す。`nav-inspections` の参照は 4 ファイル 9 か所、`nav-flights` は 2 ファイル 2 か所 |
| — | `nav-map`（新）、`ops-map-page`（新） | 追加 |
| `ops-header`・`ops-brand`・`ops-brand-mark`・`ops-logo`・`user-menu`・`user-menu-button`・`user-menu-about`・`ops-me-*`・`skip-to-main`・`ops-sidebar`・`ops-bottom-nav`・`ops-root` | 同じ名前 | 構造を変えても名前を残す（`ops-brand-mark` はスマホの今日のロゴに残す） |

`nav-*` は式 `` nav-${it.key} ``、台帳の行は式 `` more-link-${m.id} `` で基準に載っている【確認】`docs/evaluations/sprint-17-testids-baseline.txt`。同じ式で足すなら、基準の一覧の差分は出ない見込み（文字列で書くなら理由つきの `--write` で足す）。E2E の直しは `docs/evaluations/sprint-50-test-changes.md` に 1 件ずつ書く。E2E の補助 `e2e/ops-menu.ts` を直すときは、名前を変えない。

### 1.3 完了条件（50-1）

| # | 条件 | 確かめ方 |
|---|---|---|
| A-1 | 375×812 で下タブが 4 つ（`nav-today`・`nav-plans`・`nav-map`・`nav-more`）、語は「今日」「飛行」「地図」「台帳」。1280×800 の左メニューの 1 段目も同じ 4 つ。`nav-verdict` がどこにも無く、`nav-journal` が下タブに無い。左メニューの `nav-journal`・`nav-flights`・`nav-inspections`・`nav-incidents` は台帳の子にある | E2E-DB（2 幅） |
| A-2 | 各メニューを押すと、`/ops`・`/ops/plans`・`/ops/map`・`/ops/more` に移り、押した項目に `aria-current="page"` と、色以外の選択の印（太字・下線・印のどれか。49 の決定）がある | E2E-DB |
| A-3 | 台帳（`/ops/more`）の見出しが「台帳」で、「日誌」「飛行記録」「点検の記録」「事故・ヒヤリハット」（`more-link-journal`・`more-link-flights`・`more-link-inspections`・`more-link-incidents`）があり、それぞれの URL に移れる。旧の点検・日誌の E2E が、この経路に移したうえで通る | E2E-DB |
| A-4 | ヘッダー（`ops-header`）の高さが 56px（±1px）、下の線が 1px。375×812 と 1280×800（スマホは今の 48 から 8px 増える） | E2E-DB（`boundingBox`、計算済みのスタイル） |
| A-5 | 未送信が 0 件のとき、ヘッダーに未送信の表示が無い。圏外の記録を 1 件作った状態（Sprint 15 の仕組み）では「！ 未送信 1 件」と記号と文字で出る（`ops-header-unsent`、新） | E2E-DB（オフラインの模擬） |
| A-6 | スマホの下層の画面（例: `/ops/aircraft`）で、ヘッダーの左に「戻る」と画面名が出る。今日の画面だけロゴが出る | E2E-DB（375×812） |
| A-7 | 現場の画面（`/ops/plans/[id]/field`）にメニューと利用者メニューが出ない（既存の挙動を維持） | 既存の E2E が通る |
| A-8 | `/ops/map` が開き、`ops-map-page` と「＋ 飛行を作る」がある。`/ops/map` を開いても maplibre の chunk の要求が 0 件 | E2E-DB（ネットワークの記録） |
| A-9 | メニューの押す部品が 48px 以上、隣との間 8px 以上、語は 16px 以上 | `expectTapTargets`・`expectFontSize` |
| A-10 | キーボードで 4 項目に届き、フォーカスがヘッダー・下タブに隠れない。スキップリンクが動く | E2E-DB |
| A-11 | `data-testid` の基準から消えたものが 0（`testids-baseline.test.ts` が通る）。新しい識別子は基準に足す（理由つきの `--write`） | 単体 |
| A-12 | 閲覧者（`viewer`）で入っても 4 項目が出て、作成の操作（「＋ 飛行を作る」）は既存の権限の規則どおりに出し分けられる | E2E-DB |
| A-13 | 禁止語・用語集の走査を通る | 既存の走査 |
| A-14 | 全体の E2E（公開側・運航管理）、`pnpm typecheck`・`lint`・`test`・`build` が通り、push 後の CI の E2E も通る。既知の不安定なテスト（とくに下部ナビの最初のタップ N3-9）は基準のコミットと比べて切り分ける。メニューを押す新しい E2E は、URL の変化を待って押し直す（N3-9 を隠すためではなく、揺れで落ちないため。押し直した回数をログに出す） | `local-verification.md`、CI |
| A-15 | 余裕の薄い寸法（`reboot-plan.md` §5。Q-20 ③、B2、作業台、voidedRecorded、E-5、A7）と `sprint16-f-db` R-3 の上限を上げていない。変更の前後の実測を `sprint-50-test-changes.md` に書く。とくに E-5（360×740、663.95／667）はスマホのヘッダーの 8px で収まらない見込みが高い【推測】。上限を上げずに収まらないときは、generator は止めてオーケストレーターに上げる（ユーザーに、スマホのヘッダーを 56 にするのを今の画面の作り直しまで待つか、その画面の余白を詰めるかを聞く） | E2E-DB、`git diff e2e/` で上限の数値の差分 0 |

## 2. 50-2 `/` の入口と、公開の判定画面の移設

### 2.1 変えること

| 項目 | 今【確認】 | 50-2 の後 |
|---|---|---|
| `/`（`OPS_ENABLED` が有効） | 公開の判定画面（`RegulationChecker`、制度の収録の一覧、運航管理への入口。ログイン済みなら今日のカード〈`ops-home-entry.tsx`〉） | 未ログインは `/ops/sign-in` へ、ログイン済みは `/ops`（今日）へ送る。判定は出さない |
| `/`（`OPS_ENABLED` が無効。本番の既定） | 公開の判定画面 | 「そらばんは社内用のアプリです。」と提供元の表記（`docs/provider-info.md` の確認済みの値だけ）。判定・地図・入力欄を出さない。noindex を維持 |
| 旧判定画面 | `/` | 質問 Q3 の推奨どおりなら、社内限定の `/ops/check`（仮の名前）へ移す。`OPS_ENABLED` とログインの裏。メニューには出さず、`/ops/map` の枠に「区域を調べる（参考）」の行を置いて入る。部品（`RegulationChecker` ほか）と出典・免責の表示は変えない |
| `/` への導線 | ホームの判定のピル（`judge-pills.tsx`、`/?start=here`・`/?start=search`）、現場の「地点を判定する」（`lib/ops-field.ts`）、サインインの画面の名前のリンク（`ops-nav.tsx` の `OpsBrandHeader`）、エラーの画面の「地点判定に戻る」（`proxy.ts`） | 判定への導線は移設先（`/ops/check?start=…`）へ付け替える。名前のリンクは `/`（入口）のまま。付け替えの一覧を test-changes に書く |
| 公開側の E2E | 31 ファイル、`/` を開くもの 25【確認】。運航管理の E2E-DB で `/` を開くもの 8、判定のピルを使うもの 4（＋公開側 `sprint9`） | §2.2 のとおり移す |
| 申請支援のフラグ（`APPLICATION_SUPPORT_ENABLED`） | 公開の `/` で既定は無効 | 移設先でも同じフラグの規則（Vercel では常に無効）。フラグ有効の E2E は作らない |

Q3 で「すぐ消す」を選んだ場合は、この節の移設をやめ、判定の部品の E2E を単体・部品のテストへ移す計画を planner が別に書く（50-2 は入口の切り替えだけにする）。

### 2.2 公開側 E2E の移し替え

- `/` を開く公開側の 25 ファイル（`map-layers`・`reliability`・`sprint7`・`sprint10`・`sprint10a`・`sprint11a`〜`sprint11g`・`sprint12a`〜`sprint12d`・`sprint12h-pr2`・`sprint15`・`sprint16-c`・`sprint16-d`・`sprint16-design`・`sprint16-m`・`sprint16-n1`・`sprint18-1`・`sprint18-3-wording`）と、運航管理の E2E-DB で `/` を開く 8 ファイル（`sprint12a-db`・`sprint12c-db`・`sprint12h-pr3b2b-db`・`sprint15-db`・`sprint16-c-db`・`sprint16-f-db`・`sprint16-n2-db`・`sprint16-n2-shots`）、判定のピルを使う 5 ファイル（`sprint9`・`sprint12c-db`・`sprint12h-pr3-db`・`sprint12g-1b-fix-db`・`sprint16-g-db`）を、1 ファイルずつ次のどれかに分ける。分け方の表を `docs/evaluations/sprint-50-test-changes.md` に置く。`sprint16-c`・`sprint16-d`・`sprint16-design` は見本のサーバー（3101）の `/` と `/ops/design` を開くので、見本の画面が今のまま開けることも確かめる。
  1. **判定の検査**: 移設先（`/ops/check`）で同じ操作・同じ期待値を通す。ログインはテスト用の認証（`AUTH_PROVIDER=test`。運航管理の E2E の仕組み）を使う。DID・工業専用地域のフィクスチャのサーバー（`playwright.config.ts` の 3101）を使う検査は、フィクスチャのデータを渡した同じ構成を移設先でも用意する。
  2. **公開の入口の検査**: `/` の新しい挙動（送り先、無効時の 1 行）の検査に置き換える。元の意図が「公開の `/` に申請支援が出ない」（`sprint18-1`）などのものは、移設先と `/` の両方で出ないことを確かめる。
  3. **入口が無くなって意味が無くなる検査**（例: 公開の `/` から運航管理への入口のリンク）: 削る。削る理由と、同じ意図を守る別の検査（ある場合）を表に書く。
- 期待値の数は減らさない（3 で削るものを除く）。削る検査は、表に 1 件ずつ理由を書き、reviewer が確かめる。
- 構成の変更（`playwright.config.ts`・`playwright.ops.config.ts`・CI の `.github/workflows/ci.yml`）が要るなら、この PR で行い、CI で実行されることを確かめる。

### 2.3 完了条件（50-2）

| # | 条件 | 確かめ方 |
|---|---|---|
| B-1 | `OPS_ENABLED` 有効・未ログインで `/` を開くと `/ops/sign-in` に移る。ログイン済みでは `/ops` に移る | E2E-DB |
| B-2 | `OPS_ENABLED` 無効で `/` を開くと、「社内用のアプリです」の 1 行と提供元の表記だけが出る。判定・地図・入力欄・`RegulationChecker` の識別子が 0。`/ops/*` は今のまま 404 | 公開側 E2E |
| B-3 | `/` の HTML に noindex がある（両方の状態） | E2E |
| B-4 | （Q3 の推奨の場合）`/ops/check` で旧判定画面が開き、移した判定の E2E が同じ期待値で通る。未ログインでは入れず、`OPS_ENABLED` 無効では 404 | E2E（移した先） |
| B-5 | `/ops/check` はメニューに無く、`/ops/map` の「区域を調べる（参考）」（`ops-map-check-link`、新）から入れる。行の語に「参考」が付く | E2E-DB |
| B-6 | 移設で消えた識別子が 0（部品は移しただけ）。`/` に新しく置く識別子（`entry-internal-only` など）を基準に足す | 単体（`testids-baseline.test.ts`） |
| B-7 | `docs/evaluations/sprint-50-test-changes.md` に §2.2 の全ファイル（公開側 25、E2E-DB 8、判定のピル 5。重なりを除く）の分け方と、削った検査の理由がある。削った期待値の数と理由が一致する | reviewer が読む |
| B-13 | 運航管理の画面から `/` への判定の導線（`/?start=` と「地点を判定する」）が 0 で、移設先へのリンクに付け替わっている（Q3 で「すぐ消す」なら導線そのものを外す） | `grep`、E2E-DB |
| B-8 | 申請支援のフラグの検査（`sprint18-1` の意図）が、移設先と `/` の両方で通る。`/api/diagnose` の応答の検査は変えない | E2E・単体 |
| B-9 | 判定エンジン（`ENGINE_VERSION`）、証跡 ID、`evidence_log`、マイグレーションの差分が 0 | `git diff` |
| B-10 | Service Worker（`/ops/sw.js`）の許可リストに `/ops/check` を足していない（圏外で判定の画面を開かない。既存の Sprint 15 の検査が通る） | 既存の E2E |
| B-11 | 禁止語・用語集の走査を、`/` と `/ops/check` に当てて通る | 走査 |
| B-12 | 全体の E2E（公開側・運航管理）、`typecheck`・`lint`・`test`・`build`、CI が通る | `local-verification.md`、CI |

## 3. やらないこと

- 色・トークンを変えない（51）。
- 今日・飛行・地図の中身を作り直さない（53〜57）。
- URL の体系を `/ops` から外さない。
- 判定のロジック・データを変えない。

## 4. 担当とレビュー

- 50-1: generator → designer（ヘッダーとメニューの見た目を 49 の見本に寄せる。色は現行のまま）→ evaluator。
- 50-2: generator → **reviewer（必須。公開面の境界、`OPS_ENABLED` の裏、申請支援のフラグ、削った検査）** → evaluator。

## 5. 質問（推奨で進めてよい）

| # | 質問 | 推奨 |
|---|---|---|
| 50-Q1 | 移設先の URL の名前 | **`/ops/check`**（短く、判定の主役感を出さない） |
| 50-Q2 | `OPS_ENABLED` 無効の `/` に、運航管理への入口のリンクを置くか | **置かない**（無効の環境では `/ops` が 404 のため） |
