# Google AdSense 設定ガイド

## Google AdSenseでサイトをリンク・認可する手順

### ステップ1：Google AdSenseアカウントの作成
1. [Google AdSense公式サイト](https://www.google.com/adsense/start)にアクセス
2. Googleアカウントでログイン
3. 「今すぐ開始」をクリック

### ステップ2：サイト情報の入力
1. **ウェブサイトのURL**を入力
   - 現在のサイトURL: `https://3000-i90k1q8hzv16pw8ht9zom-e15cf8e7.sg1.manus.computer`
   - またはカスタムドメイン（例：`https://videoconverter.com`）

2. **言語を選択**
   - 日本語を選択

3. **メールアドレス確認**
   - Google AdSenseからの通知を受け取るメールアドレス

### ステップ3：サイト認証（ドメイン検証）
Google AdSenseはサイトの所有権を確認する必要があります。以下の方法から選択：

#### 方法A：メタタグによる認証（推奨）
1. Google AdSenseダッシュボードで提供されるメタタグをコピー
   ```html
   <meta name="google-adsense-account" content="ca-pub-xxxxxxxxxxxxxxxx">
   ```

2. このサイトの `client/index.html` の `<head>` セクションに貼り付け
   ```html
   <head>
     <!-- ... 既存のメタタグ ... -->
     <meta name="google-adsense-account" content="ca-pub-xxxxxxxxxxxxxxxx">
   </head>
   ```

3. 変更をコミットして本番環境にデプロイ
   ```bash
   # Manus管理画面で新しいチェックポイントを作成
   # Publishボタンで本番環境に公開
   ```

4. Google AdSenseダッシュボードで「確認」をクリック

#### 方法B：DNSレコード認証（カスタムドメイン使用時）
1. カスタムドメインを購入・設定している場合
2. ドメインプロバイダーのDNS設定にTXTレコードを追加
3. Google AdSenseが提供するTXTレコードをコピーして追加

### ステップ4：自動広告の有効化
1. Google AdSenseダッシュボードにログイン
2. 左メニューから「広告」→「自動広告」を選択
3. サイトURLを確認
4. 「自動広告を有効にする」をトグルON
5. コードをコピー

### ステップ5：自動広告コードの実装
1. `client/src/main.tsx` または `client/index.html` に自動広告コードを追加
   ```html
   <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-xxxxxxxxxxxxxxxx"
     crossorigin="anonymous"></script>
   ```

2. または、React コンポーネントで実装（既に用意済み）：
   ```tsx
   import { AdSenseScript } from "@/components/AdSense";
   
   function App() {
     return (
       <>
         <AdSenseScript />
         {/* ... アプリケーション ... */}
       </>
     );
   }
   ```

### ステップ6：環境変数の設定
1. Manus管理画面の「Settings」→「Secrets」にアクセス
2. 新しい環境変数を追加：
   - **キー**: `VITE_ADSENSE_CLIENT_ID`
   - **値**: `ca-pub-xxxxxxxxxxxxxxxx`（Google AdSenseから取得したクライアントID）

### ステップ7：広告スロットの設定（オプション）
自動広告ではなく、特定の場所に広告を配置したい場合：

1. Google AdSenseダッシュボードで新しい広告ユニットを作成
2. 広告スロットIDをコピー
3. コンポーネントで使用：
   ```tsx
   import { AdSenseAd } from "@/components/AdSense";
   
   export function MyPage() {
     return (
       <div>
         <AdSenseAd slot="1234567890" format="auto" responsive={true} />
       </div>
     );
   }
   ```

## よくある質問

### Q: 「有効なトップレベルドメインを指定してください」というエラーが出ます
**A:** 以下のいずれかを試してください：
- Manusの自動生成ドメイン（`manus.computer`のサブドメイン）を使用
- カスタムドメインを購入・設定
- URLの形式を確認（`https://` で始まる必要があります）

### Q: 審査にはどのくらい時間がかかりますか？
**A:** 通常1～3日ですが、最大で2週間かかる場合もあります。

### Q: 自動広告とカスタム広告の違いは？
**A:** 
- **自動広告**：Google AdSenseが最適な場所に自動配置。設定が簡単。
- **カスタム広告**：特定の場所に手動配置。より細かい制御が可能。

### Q: 広告が表示されません
**A:** 以下を確認してください：
- メタタグが正しく実装されているか
- Google AdSenseの審査が完了しているか
- クライアントIDが正しく設定されているか
- ブラウザのキャッシュをクリアしているか

## トラブルシューティング

| 問題 | 解決方法 |
|------|--------|
| ドメイン検証エラー | メタタグを `<head>` に追加し、本番環境にデプロイ |
| 広告が表示されない | キャッシュをクリア、クライアントID確認、審査状況確認 |
| 「サイトが確認できません」 | URLが正しいか、サイトが公開されているか確認 |
| クライアントIDが見つからない | Google AdSenseダッシュボード → 設定 → アカウント情報 |

## 参考リンク
- [Google AdSense公式ヘルプ](https://support.google.com/adsense)
- [自動広告について](https://support.google.com/adsense/answer/9261307)
- [カスタム広告ユニット](https://support.google.com/adsense/answer/9271485)
