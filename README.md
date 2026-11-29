# そらばん（Soraban）

ドローンの**飛行計画の通報**、**飛行前・飛行後の点検**、**飛行日誌**（離陸・着陸の時刻と飛行時間）を一つにまとめる運航管理アプリ。

提供元：フューチャーテック株式会社（`docs/provider-info.md`）

## サービスの考え方

- **社内用の運航管理アプリ**: フューチャーテックの社内（10 名以内）で使う。1 つの飛行を 1 枚のカードにし、「範囲と日時 → 運航管理者の確認 → 通報 → 飛行前点検 → 離陸・着陸 → 飛行後点検と日誌」の 6 段階を、今やる段階だけ開いて進める。事務所の PC で計画し、現場のスマホ（PWA）で点検と記録をつける。電波の届かない場所でも記録できる。
- **主役**: 飛行計画の通報、運航管理者の確認（必須）、飛行前・飛行後の点検、飛行日誌（様式 1・2）。地図では DID・空港等の周辺などのレイヤーを切り替え、飛行範囲を点の追加・移動・削除で引ける。
- **DIPS との連携**: DIPS の通報 API（FPR）で、飛行計画の通報をアプリから送れるようにする。API の利用申請は準備中で、クライアント ID が届くまでは、DIPS へ転記して受付番号をアプリに記録する。送信は、利用者本人の DIPS のログインと最終確認のもとで行う。
- **判定はおまけ**: 法令・条例の確認は、地図の区域の説明と参考の 1 行に限る。確認していない地域は「未確認」と示し、「問題なし」とは示さない。公開の判定ページは置かない。
- **境界**: 許可・承認などの**申請の代行・支援はしない**。

仕様は `docs/spec.md`、決定の記録は `docs/planning/2026-11-29-reboot-decisions.md`。

## 開発状況

2026-11-29 に企画から作り直した（再企画）。今ある画面は旧構成のままで、新しい構成（メニュー「今日・飛行・地図・台帳」、配色の見直し）へ順に移す。運航管理（`/ops`）は、機能フラグ `OPS_ENABLED` が有効なときだけ開く。本番の既定は無効で、無効のときは画面も API も 404 になる。

- 動いているもの（旧構成）: 飛行計画、運航管理者の確認、通報の準備と手動記録、日常点検、飛行記録、現場モード（圏外でも記録できる PWA）、許可・承認の控えの登録、事故・ヒヤリハット、範囲の保存と DIPS の形式への変換。公開の `/` にはまだ旧い判定画面がある（Sprint 50 で外す）。
- まだ無いもの: DIPS への送信、地図での範囲の編集とレイヤーの切り替えの新しい画面、保険の台帳、様式の PDF。
- 計画: `docs/sprints/reboot-plan.md`（Sprint 49〜66）、スプリントの索引 `docs/sprints/README.md`。

### 既知の制約

- **DID ポリゴンデータはリポジトリ未追跡**（`packages/regulations/data/did/by-pref/` は .gitignore）。データが無い環境では DID は「未確認」となる。取得は `pnpm --filter @soraban/regulations fetch:did`。
- 地図の区域の情報は参考で、法令・条例・データの更新や欠落がありうる。最終確認は、DIPS・航空局および各管理者で行う。
- 法務まわり（免責、規約、専門家の確認）は整備中。専門家の確認が済むまで、外部への提供はしない（`docs/sprints/legal-info-plan.md`）。

## 技術スタック

- Next.js 16 + Tailwind v4 + MapLibre GL（`apps/web`）。スマホは PWA としてホーム画面に追加して使う。
- Neon（PostgreSQL 18 + PostGIS 3.6、aws-ap-southeast-1）。ドライバは `pg`、マイグレーションは `packages/db/migrations` の SQL ＋最小ランナー。認証は Neon Auth。
- TypeScript strict / pnpm workspace。

## モノレポ構成

```
apps/
  web/       — Next.js 16 (App Router, Turbopack, Tailwind v4)
  scraper/   — 条例スクレイパ
packages/
  db/          — @soraban/db: Neon（pg）接続層・SQL マイグレーション
  dips/        — @soraban/dips: DIPS 連携の型と手動・模擬のゲートウェイ
  regulations/ — @soraban/regulations: 規制データ／型
  geo/         — @soraban/geo: 緯度経度・GSI ヘルパ
```

## 開発コマンド

- `pnpm install` — 依存関係取得
- `pnpm dev` — Web を起動（`apps/web`）
- `pnpm typecheck` / `pnpm lint` / `pnpm test` / `pnpm build`
- `pnpm test:e2e` — 公開側の E2E（Playwright。初回は `pnpm exec playwright install chromium`）
- `pnpm test:db` — DB を使うテスト（`TEST_DATABASE_URL` が必要。未設定ならスキップ、`REQUIRE_DB_TESTS=1` なら失敗）
- `pnpm test:e2e:ops` — 運航管理の E2E（PostgreSQL + PostGIS と `soraban_app` ロールが必要）
- `pnpm db:status`・`pnpm db:migrate` — マイグレーションの確認・適用（`DATABASE_URL_UNPOOLED`。手順は `packages/db/README.md`）

ローカルでの検証の手順と既知の不安定なテストは `docs/runbooks/local-verification.md`。

## CI

`.github/workflows/ci.yml`：PR と `main` への push で typecheck / lint / test / build、続けて Playwright E2E（DB なし）と、PostGIS のサービスコンテナを使う `db` ジョブ（マイグレーション適用・`pnpm test:db`・運航管理の E2E）を実行する。`docs/**` と `*.md` だけの変更では動かない。

## 開発の進め方

計画 → 実装 → 独立レビュー → デザイン → 評価の順に、役割を分けたエージェントで進める（`CLAUDE.md`、`.claude/agents/`）。スプリントの契約と評価レポートは `docs/sprints/`、`docs/evaluations/`。
