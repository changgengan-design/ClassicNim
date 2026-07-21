# 生成 nim-game.html
$out = 'C:\Users\Administrator\Documents\Codex\2026-07-16\new-chat\outputs\nim-game.html'
$enc = New-Object System.Text.UTF8Encoding($false)

# 所有内容里的单引号用 '' 转义 (PowerShell here-string 转义规则)
# JS 字符串内嵌：使用真实单引号（PS 转义成 ''）

$html = @"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=1024">
<title>经典尼姆博弈 · Classic Nim</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { height: 100%; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #2c3e50;
    overflow-x: hidden;
  }
  button { font-family: inherit; }
  .screen { display: none; background: #ffffff; border-radius: 20px; padding: 40px; box-shadow: 0 24px 60px rgba(0, 0, 0, 0.18); animation: screenFadeIn 0.3s ease; }
  .screen.active { display: block; }
  @keyframes screenFadeIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
  .btn {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #ffffff; border: none; padding: 14px 28px; border-radius: 12px;
    font-size: 16px; font-weight: 600; cursor: pointer;
    transition: transform 0.18s ease, box-shadow 0.18s ease;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.35);
  }
  .btn:hover { transform: translateY(-2px); box-shadow: 0 8px 18px rgba(102, 126, 234, 0.5); }
  .btn:active { transform: translateY(0); }
  .btn.large { padding: 20px 44px; font-size: 20px; }
  .btn.secondary { background: #ffffff; color: #667eea; border: 2px solid #667eea; box-shadow: none; }
  .btn.secondary:hover { background: #eef2ff; box-shadow: none; transform: translateY(-2px); }
  .btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
  .btn-group { display: flex; gap: 16px; justify-content: center; flex-wrap: wrap; }
  #screen-a { text-align: center; min-width: 420px; }
  #screen-a .logo { font-size: 64px; margin-bottom: 16px; }
  #screen-a h1 {
    font-size: 38px; font-weight: 700;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    background-clip: text; margin-bottom: 12px;
  }
  #screen-a .subtitle { color: #6b7280; margin-bottom: 36px; font-size: 15px; }
  #screen-a .meta { margin-top: 28px; font-size: 12px; color: #9ca3af; }
  #screen-b { min-width: 520px; position: relative; }
  #screen-b .back-link { position: absolute; left: 24px; top: 24px; color: #667eea; cursor: pointer; font-size: 14px; user-select: none; }
  #screen-b .back-link:hover { text-decoration: underline; }
  #screen-b h2 { text-align: center; font-size: 28px; margin: 8px 0 8px; }
  #screen-b .hint { text-align: center; color: #6b7280; margin-bottom: 28px; font-size: 14px; }
  #screen-b .choice-hint { text-align: center; color: #9ca3af; font-size: 12px; margin-top: 24px; }
  #screen-c { min-width: 720px; padding: 28px 32px; position: relative; }
  .game-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
  .game-title { font-size: 18px; font-weight: 700; color: #1f2937; }
  .restart-link {
    background: transparent; border: 1px solid #e5e7eb; color: #6b7280;
    padding: 6px 14px; border-radius: 8px; cursor: pointer;
    font-size: 13px; transition: background 0.18s, color 0.18s;
  }
  .restart-link:hover { background: #f3f4f6; color: #374151; }
  .status-bar {
    text-align: center; padding: 14px; border-radius: 10px;
    margin-bottom: 14px; font-size: 16px; font-weight: 600;
    transition: background 0.3s ease, color 0.3s ease;
  }
  .status-bar.player-turn { background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%); color: #1e3a8a; }
  .status-bar.system-turn { background: linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%); color: #9d174d; }
  .status-bar.idle       { background: #f3f4f6; color: #6b7280; }
  .hint-panel { border-radius: 12px; padding: 12px 16px; margin-bottom: 18px; font-size: 13px; line-height: 1.6; border: 1px solid; transition: background 0.3s ease, border-color 0.3s ease, color 0.3s ease; }
  .hint-panel.winning  { background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); border-color: #a7f3d0; color: #065f46; }
  .hint-panel.losing   { background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%); border-color: #fecaca; color: #991b1b; }
  .hint-panel.neutral  { background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%); border-color: #d1d5db; color: #4b5563; }
  .hint-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .hint-row + .hint-row { margin-top: 4px; }
  .hint-formula { font-family: 'Menlo', 'Consolas', 'Courier New', monospace; background: rgba(255,255,255,0.7); padding: 2px 10px; border-radius: 6px; font-size: 13px; }
  .hint-result  { font-family: 'Menlo', 'Consolas', 'Courier New', monospace; font-weight: 700; padding: 2px 10px; border-radius: 6px; background: rgba(255,255,255,0.85); }
  .hint-badge { font-weight: 700; padding: 3px 12px; border-radius: 999px; background: #10b981; color: #ffffff; font-size: 12px; letter-spacing: 1px; }
  .hint-panel.losing .hint-badge { background: #ef4444; }
  .hint-suggestion, .hint-tactic { font-size: 12px; opacity: 0.85; }
  .hint-tactic { opacity: 0.75; }
  .piles-container { display: flex; justify-content: space-around; align-items: flex-end; gap: 24px; margin-bottom: 24px; min-height: 240px; }
  .pile {
    background: #fafafa; border: 3px solid #e5e7eb; border-radius: 16px;
    padding: 18px 24px 20px; min-width: 140px; text-align: center;
    position: relative; cursor: pointer;
    transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
  }
  .pile.interactive:hover { transform: scale(1.05); border-color: #667eea; box-shadow: 0 8px 20px rgba(102, 126, 234, 0.22); }
  .pile.selected { border-color: #667eea; background: #eef2ff; box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3); }
  .pile.disabled { cursor: not-allowed; opacity: 0.55; }
  .pile-label { font-size: 13px; color: #6b7280; margin-bottom: 6px; font-weight: 500; }
  .pile-count { font-size: 18px; color: #1f2937; font-weight: 700; margin-bottom: 10px; }
  .pile-stones { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; min-height: 24px; }
  .stone {
    width: 14px; height: 14px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 50%; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.18);
    transition: opacity 0.3s ease, transform 0.3s ease;
  }
  .stone.removing { opacity: 0; transform: scale(0.4) translateY(-22px); }
  .pile.empty .pile-stones { color: #9ca3af; font-size: 12px; }
  .pile.system-target { border-color: #ec4899; box-shadow: 0 0 0 4px rgba(236, 72, 153, 0.15); }
  .operation-area {
    background: #f9fafb; border-radius: 14px; padding: 20px;
    text-align: center; min-height: 110px;
    display: flex; flex-direction: column; justify-content: center; align-items: center;
    transition: opacity 0.2s ease;
  }
  .operation-area.disabled { pointer-events: none; opacity: 0.5; }
  .operation-hint { color: #6b7280; font-size: 14px; }
  .operation-hint strong { color: #4b5563; }
  .number-buttons { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; margin-top: 14px; }
  .number-btn {
    background: #ffffff; border: 2px solid #667eea; color: #667eea;
    padding: 10px 18px; border-radius: 10px; cursor: pointer;
    font-size: 15px; font-weight: 600;
    transition: all 0.15s ease; min-width: 56px;
  }
  .number-btn:hover { background: #667eea; color: #ffffff; transform: translateY(-2px); }
  .number-btn:active { transform: translateY(0); }
  .hand {
    position: fixed; font-size: 64px; line-height: 1;
    z-index: 100; pointer-events: none; user-select: none;
    opacity: 0;
    filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.25));
    will-change: transform, left, top, opacity;
  }
  .hand.active { opacity: 1; }
  .modal-overlay {
    display: none; position: fixed; inset: 0;
    background: rgba(17, 24, 39, 0.55); z-index: 200;
    align-items: center; justify-content: center;
    animation: screenFadeIn 0.3s ease;
  }
  .modal-overlay.active { display: flex; }
  .modal {
    background: #ffffff; padding: 40px 48px; border-radius: 20px;
    text-align: center; min-width: 360px; max-width: 480px;
    animation: modalIn 0.3s ease-out;
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.3);
  }
  @keyframes modalIn { from { opacity: 0; transform: scale(0.7); } to { opacity: 1; transform: scale(1); } }
  .modal-emoji { font-size: 64px; margin-bottom: 12px; }
  .modal-title { font-size: 30px; font-weight: 700; margin-bottom: 12px; }
  .modal-title.win  { color: #10b981; }
  .modal-title.lose { color: #ef4444; }
  .modal-message { color: #6b7280; margin-bottom: 28px; font-size: 14px; line-height: 1.6; }
  .music-toggle {
    position: fixed; top: 18px; right: 18px;
    background: rgba(255, 255, 255, 0.85);
    border: 1px solid rgba(255, 255, 255, 0.5);
    border-radius: 999px; padding: 8px 14px; cursor: pointer;
    font-size: 13px; color: #4b5563; z-index: 150; user-select: none;
    display: flex; align-items: center; gap: 6px;
    backdrop-filter: blur(8px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    transition: transform 0.15s ease, opacity 0.2s ease, background 0.2s ease;
  }
  .music-toggle:hover { transform: scale(1.05); background: rgba(255, 255, 255, 0.95); }
  .music-toggle.muted { opacity: 0.55; }
  .music-toggle .vol-icon { font-size: 16px; }
</style>
</head>
<body>
"@

[System.IO.File]::WriteAllText($out, $html, $enc)
Write-Output ("Phase 1 written: " + (Get-Item $out).Length + " bytes")
