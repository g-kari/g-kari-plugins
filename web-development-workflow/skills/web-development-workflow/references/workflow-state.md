# 共有ステートの例

これは記録のためのフォーマット例であり、実行エンジンや作業開始の指示ではない。既存のタスク管理・履歴・PRに適合する形式があればそれを利用する。秘密情報、認証情報、非公開の個人データは記録しない。

```yaml
goal: "ユーザーが設定画面から値を変更し、再読込して確認できる"
scope: "依頼された設定画面と関連保存処理"
continuation:
  requested: false
  stop_condition: null
  latest_instruction_checked_at: null
  candidate_evidence: []
  proposed_improvement: null
  next_check: null
revision:
  base: null
  head: null
acceptance:
  - id: A1
    check: "入力→保存→再読込まで一貫して動く"
    state: pending
  - id: A2
    check: "不正な値は拒否し既存値が保持される"
    state: pending
  - id: A3
    check: "PC・スマホで操作できる"
    state: pending
limits:
  max_iteration: 3
  time_budget: "開始時に明示"
  cost_budget: "既存の許可範囲内"
iteration: 0
active_node: design
next_node: implementation
nodes:
  design: { owner: null, state: pending }
  implementation: { owner: null, state: pending }
  deterministic_verification: { owner: null, state: pending }
  independent_evaluation: { owner: null, state: pending }
  integration: { owner: null, state: pending }
  deployment: { owner: null, state: not_requested }
  live_acceptance: { owner: null, state: not_requested }
evidence: []
blocked: []
```

証拠は日時、対象リビジョン、環境、受入項目ID、実施コマンドや画面、結果、ログの安全な参照先を記録する。許可がない操作や未観測の事実に successful を付けない。hold / blocked / failed / skipped / not_requested / passed を用途に応じて分ける。依存ノードの失敗を無関係な成功で上書きしない。

## 遷移時のチェック

- 検証が失敗したら該当する受入項目だけ修正対象へ戻し、更新後の版で影響範囲と回帰を再確認。
- 入力が不足している場合は実装を想像で完了させず、調査できる範囲を進める。不足が解消できなければブロックを記録。
- 同一作業に並列担当がいる場合は重複着手しない。担当範囲外の独立した工程があれば進められる。
- 最終状態は利用者の目的、受入項目、検証、統合、公開先動作をそれぞれ照合して決定。
