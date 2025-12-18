# Google Search Console登録ガイド

このガイドでは、VideoConverterをGoogle Search Consoleに登録し、Google検索結果に表示されるようにするための手順を説明します。

## 前提条件

- Googleアカウント（Gmail等）
- サイトがすでに本番環境で公開されていること
- サイトのURL：`https://3000-i90k1q8hzv16pw8ht9zom-e15cf8e7.sg1.manus.computer`

## ステップ1：Google Search Consoleにアクセス

1. [Google Search Console](https://search.google.com/search-console)にアクセス
2. Googleアカウントでログイン
3. 「プロパティを追加」をクリック

## ステップ2：プロパティの選択

Google Search Consoleでは2つのプロパティタイプが選択できます。

### ドメインプロパティ（推奨）
- **形式**：`manus.computer`
- **メリット**：すべてのサブドメイン、プロトコル（http/https）をカバー
- **デメリット**：DNSレコード認証が必要

### URLプレフィックスプロパティ
- **形式**：`https://3000-i90k1q8hzv16pw8ht9zom-e15cf8e7.sg1.manus.computer`
- **メリット**：すぐに登録可能
- **デメリット**：このURLのみが対象

**現在の状況では、URLプレフィックスプロパティでの登録をお勧めします。**

## ステップ3：URLプレフィックスプロパティの登録

1. 「URLプレフィックス」を選択
2. 以下のURLを入力：
   ```
   https://3000-i90k1q8hzv16pw8ht9zom-e15cf8e7.sg1.manus.computer
   ```
3. 「続行」をクリック

## ステップ4：所有権の確認

Google Search Consoleはサイトの所有権を確認する必要があります。複数の方法があります。

### 方法1：HTMLファイルアップロード（推奨）

1. Google Search Consoleから提供されるHTMLファイル（例：`google1234567890abcdef.html`）をダウンロード
2. Manusプロジェクトの `client/public/` フォルダに配置
3. Manus管理画面で新しいチェックポイントを作成
4. 「Publish」ボタンで本番環境にデプロイ
5. Google Search Consoleで「確認」をクリック

**手順詳細：**

```bash
# ファイルをpublicフォルダに配置
cp google1234567890abcdef.html /home/ubuntu/video_converter/client/public/
```

### 方法2：メタタグ

1. Google Search Consoleから提供されるメタタグをコピー
2. `client/index.html` の `<head>` セクションに追加
3. 本番環境にデプロイ
4. Google Search Consoleで「確認」をクリック

### 方法3：DNSレコード

1. ドメインプロバイダーのDNS設定にアクセス
2. Google Search Consoleから提供されるTXTレコードを追加
3. Google Search Consoleで「確認」をクリック

## ステップ5：サイトマップの送信

所有権確認後、サイトマップを送信します。

1. Google Search Console左メニューの「サイトマップ」をクリック
2. 以下のURLを入力：
   ```
   https://3000-i90k1q8hzv16pw8ht9zom-e15cf8e7.sg1.manus.computer/sitemap.xml
   ```
3. 「送信」をクリック

**確認：** VideoConverterには既に `client/public/sitemap.xml` が配置されています。

## ステップ6：robots.txtの確認

1. Google Search Console左メニューの「robots.txt テスター」をクリック
2. robots.txtが正しく配置されていることを確認

**確認：** VideoConverterには既に `client/public/robots.txt` が配置されています。

## ステップ7：インデックスカバレッジの確認

1. Google Search Console左メニューの「インデックス」→「カバレッジ」をクリック
2. エラーや警告がないことを確認
3. 「有効」なページ数を確認

## ステップ8：検索パフォーマンスの監視

1. Google Search Console左メニューの「検索パフォーマンス」をクリック
2. 以下の情報を確認：
   - **クリック数**：検索結果からサイトがクリックされた回数
   - **表示回数**：検索結果に表示された回数
   - **平均掲載順位**：検索結果での平均順位
   - **平均クリック率**：表示されたうち、クリックされた割合

## よくある質問

### Q：検索結果に表示されるまでどのくらい時間がかかりますか？

**A：** 通常、サイトマップ送信後、数日～2週間でGoogleのクローラーがインデックスを開始します。その後、検索結果に表示されるまでさらに数日かかる場合があります。

### Q：検索結果に表示されていません

**A：** 以下を確認してください：
- サイトマップが正しく送信されているか
- robots.txtでクローラーをブロックしていないか
- サイトにエラーがないか（インデックスカバレッジを確認）
- 十分な時間が経過しているか（最低1週間は待つ）

### Q：特定のキーワードで上位に表示されたいです

**A：** 以下の対策が効果的です：
- ブログ記事にキーワードを自然に含める
- メタディスクリプションを最適化
- 内部リンクを増やす
- 外部サイトからのリンク（バックリンク）を増やす

### Q：検索順位を上げるにはどうしたらいいですか？

**A：** SEO対策の基本：
1. **コンテンツの質**：ユーザーの検索意図に合った、有用なコンテンツを作成
2. **キーワード最適化**：タイトル、メタディスクリプション、見出しにキーワードを含める
3. **ページ速度**：サイトの読み込み速度を改善
4. **モバイル対応**：スマートフォンでの表示を最適化
5. **バックリンク**：他のサイトからのリンクを増やす

## 次のステップ

1. **Google Search Consoleへの登録完了後**：
   - 毎日の検索パフォーマンスを監視
   - クリック数が少ないキーワードについて、コンテンツを改善
   - 定期的にブログ記事を追加

2. **Google Analyticsの連携**：
   - Google Analyticsを設定し、より詳細なユーザー行動を分析
   - ユーザーの流入元、滞在時間、コンバージョン率を追跡

3. **継続的なSEO改善**：
   - 毎月、検索パフォーマンスレポートを確認
   - 改善の余地があるページを特定し、最適化
   - 新しいキーワード機会を発見し、新しいコンテンツを作成

## サポート

Google Search Consoleの詳細なドキュメントは、[Google Search Central](https://developers.google.com/search)を参照してください。
