import { Router, Request, Response } from 'express';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const { token } = req.query;

  if (!token || typeof token !== 'string' || token.trim().length === 0) {
    res.status(400).send('<html><body><h1>缺少 token 参数</h1><p>请提供有效的验证令牌。</p></body></html>');
    return;
  }

  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Teen Guardian — 绑定确认</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      margin: 0;
      background: #f5f5f7;
      color: #1d1d1f;
    }
    .card {
      background: white;
      border-radius: 16px;
      padding: 40px;
      box-shadow: 0 4px 24px rgba(0,0,0,0.08);
      text-align: center;
      max-width: 400px;
      width: 90%;
    }
    h1 {
      font-size: 22px;
      font-weight: 600;
      margin: 0 0 12px;
    }
    p {
      font-size: 16px;
      color: #6e6e73;
      margin: 0 0 32px;
      line-height: 1.5;
    }
    .btn {
      display: inline-block;
      background: #007aff;
      color: white;
      border: none;
      border-radius: 12px;
      padding: 14px 40px;
      font-size: 16px;
      font-weight: 500;
      cursor: pointer;
      text-decoration: none;
      transition: background 0.2s;
    }
    .btn:hover {
      background: #0066d6;
    }
    .cancel {
      display: inline-block;
      margin-top: 16px;
      color: #6e6e73;
      text-decoration: none;
      font-size: 14px;
    }
    .cancel:hover {
      color: #1d1d1f;
    }
  </style>
</head>
<body>
  <div class="card">
    <h1>Teen Guardian — 绑定确认</h1>
    <p>确认将此设备绑定为家长通知设备吗？</p>
    <form action="/api/v1/devices/register" method="post">
      <input type="hidden" name="parentId" value="${escapeHtml(token)}">
      <input type="hidden" name="fcmToken" value="${escapeHtml(token)}">
      <button type="submit" class="btn">确认绑定</button>
    </form>
    <br>
    <a href="#" class="cancel" onclick="history.back();return false;">取消</a>
  </div>
</body>
</html>`;

  res.type('html').send(html);
});

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export default router;
