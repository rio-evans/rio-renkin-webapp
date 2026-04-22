# リオの錬金生活 静的Webアプリ版 v1 checked

## これは何？
Next.jsではなく、Vercelでビルド不要の静的Webアプリ版です。

- index.html
- styles.css
- app.js
- assets/

に分けています。自己完結HTMLではありません。

## なぜこの版にしたか
以前のNext.js版は、依存関係・型・ビルドでエラーが起きやすかったため、
まずは「自分用にどこでも使える」ことを最優先にして、Vercelのビルドが不要な構成にしました。

## GitHubにアップするもの
このフォルダの中身を全部アップロードしてください。

- index.html
- styles.css
- app.js
- assets

## Vercelでの使い方
GitHubにアップロードしたあと、VercelでImportすればOKです。
package.jsonがないため、npm run build は実行されません。

## 動作確認
以下を確認済みです。

- 必要ファイルが存在する
- 画像参照パスが存在する
- app.js の構文チェック
- Python簡易サーバーで index.html / styles.css / app.js / 主要画像にアクセス可能
