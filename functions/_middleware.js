export async function onRequest(context) {
  // ★ 1. ここに固定パスワードを設定してください
  const PASSWORD = "guest4649";
  // ★ 2. 認証済みとみなす合言葉（任意の英数字に変更してください）
  const COOKIE_TOKEN = "auth_kotonoha_a0244";

  const request = context.request;
  const cookieHeader = request.headers.get("Cookie") || "";

  // すでにログイン済み（正しいCookieを持っている）場合はそのままページを表示
  if (cookieHeader.includes(`site_auth=${COOKIE_TOKEN}`)) {
    return await context.next();
  }

  let errorMessage = "";

  // パスワードが送信（POST）されたときの判定処理
  if (request.method === "POST") {
    const formData = await request.formData();
    const inputPassword = formData.get("password");

    if (inputPassword === PASSWORD) {
      // パスワード一致：Cookieをセットして元のページへリダイレクト（7日間有効）
      return new Response(null, {
        status: 302,
        headers: {
          "Location": request.url,
          "Set-Cookie": `site_auth=${COOKIE_TOKEN}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800`,
        },
      });
    } else {
      errorMessage = "パスワードが正しくありません。";
    }
  }

  // 未認証時に表示するHTMLログイン画面（ダークテーマ）
  const html = `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <title>限定公開ページ - パスワード認証</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #0f131d 0%, #1a2234 100%);
      color: #ffffff;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Hiragino Sans", sans-serif;
      padding: 20px;
    }
    .login-card {
      width: 100%;
      max-width: 380px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 16px;
      padding: 36px 28px;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.45);
      text-align: center;
    }
    h1 {
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 10px;
      letter-spacing: 0.04em;
    }
    p.desc {
      font-size: 0.85rem;
      color: #a0aec0;
      margin-bottom: 24px;
      line-height: 1.5;
    }
    input[type="password"] {
      width: 100%;
      padding: 12px 14px;
      border-radius: 8px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      background: rgba(15, 19, 29, 0.8);
      color: #ffffff;
      font-size: 1rem;
      margin-bottom: 16px;
      outline: none;
    }
    input[type="password"]:focus {
      border-color: #63b3ed;
    }
    button {
      width: 100%;
      padding: 12px;
      border: none;
      border-radius: 8px;
      background: #3182ce;
      color: #ffffff;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.2s;
    }
    button:hover {
      background: #2b6cb0;
    }
    .error {
      color: #fc8181;
      font-size: 0.85rem;
      margin-bottom: 14px;
    }
  </style>
</head>
<body>
  <div class="login-card">
    <h1>限定公開ギャラリー</h1>
    <p class="desc">閲覧するにはパスワードを入力してください。</p>
    ${errorMessage ? `<div class="error">${errorMessage}</div>` : ""}
    <form method="POST">
      <input type="password" name="password" placeholder="パスワードを入力" required autofocus>
      <button type="submit">入室する</button>
    </form>
  </div>
</body>
</html>`;

  return new Response(html, {
    status: errorMessage ? 401 : 200,
    headers: {
      "Content-Type": "text/html; charset=UTF-8",
    },
  });
}