# Translates outputs/nim-game.html from Chinese to English.
# Here-string data section: one entry per line, key and value separated by U+2192 (arrow).
# Multi-line keys/values use literal \n for embedded newlines (unescaped at parse).

$ErrorActionPreference = 'Stop'
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$src = 'C:\Users\Administrator\Desktop\ClassicNim\outputs\nim-game.html'
$bak = "$src.zh.bak"

$original = ($utf8NoBom.GetString([System.IO.File]::ReadAllBytes($src)) -replace "`r`n", [char]10)
"original chars: $($original.Length)"
if (-not (Test-Path $bak)) { [System.IO.File]::WriteAllBytes($bak, [System.IO.File]::ReadAllBytes($src)); 'backup created' } else { 'backup exists' }

# ---- Translation data (here-string) ----
$data = @'
经典尼姆博弈 · Classic Nim→Classic Nim · The Classic Game
<html lang="zh-CN">→<html lang="en">
aria-label="启动页"→aria-label="Start screen"
aria-label="先手选择"→aria-label="Choose first player"
aria-label="游戏主界面"→aria-label="Game board"
aria-label="游戏规则"→aria-label="Game rules"
title="开启后提示面板会直接告诉你该怎么走"→title="When enabled, the hint panel tells you the best move"
title="返回先手选择"→title="Back to first-player selection"
title="背景音乐开关"→title="Toggle background music"
/* === Header 控制区：提示开关 === */→/* === Header controls: hint toggle === */
/* === 简化后的提示面板 === */→/* === Simplified hint panel === */
/* === 屏幕 D：游戏规则 === */→/* === Screen D: game rules === */
/* ---------- 1) Nim-sum 提示 ---------- */→/* ---------- 1) Nim-sum hint ---------- */
/* ---------- 2) 屏幕切换 ---------- */→/* ---------- 2) Screen switching ---------- */
/* ---------- 3) 游戏流程 ---------- */→/* ---------- 3) Game flow ---------- */
/* AI：Nim-sum 必胜策略 */→/* AI: Nim-sum winning strategy */
/* ====================================================\n * 经典尼姆博弈 · 核心逻辑 + 提示 + 背景音乐\n * ==================================================== */→/* ====================================================\n * Classic Nim · core logic + hints + background music\n * ==================================================== */
/* ====================================================\n * Web Audio API · 程序化背景音乐 & 音效（零文件依赖）\n * ==================================================== */→/* ====================================================\n * Web Audio API · procedural music & SFX (no asset files)\n * ==================================================== */
  // 提示开关关闭：隐藏整个面板→  // Hint toggle off: hide the entire panel
  // 游戏结束→  // Game over
  // 系统回合：仅显示等待状态，不透露系统策略→  // System turn: only show a waiting state, do not reveal strategy
  // 玩家回合：判断是否必胜→  // Player turn: check for a forced win
  // 必胜：直接告诉最优步→  // Winning position: show the optimal move
恭喜你赢得了这一局博弈。→Congratulations on winning this match.
恭喜你拿走了最后一颗石子，赢得了这局博弈！→You took the last stone — well played!
系统巧妙地拿走了最后一颗石子。→The system took the last stone with a clever move.
你输了，再来一局？→You Lost — Try Again?
再接再厉吧！→Better luck next time!
你赢了！→You Win!
🏠 返回主菜单→🏠 Back to Home
🏠 返回主页→🏠 Back to Home
🎮 经典模式→🎮 Classic Mode
📖 游戏规则→📖 How to Play
👤 玩家先手→👤 Player Goes First
🤖 系统先手→🤖 System Goes First
🎮 开始游戏→🎮 Start Game
🔄 再来一局→🔄 Play Again
↻ 重新开始→↻ Restart
← 返回→← Back
音乐 开→Music On
音乐 关→Music Off
👤 玩家回合→👤 Your Turn
🤖 系统回合→🤖 System Turn
🤖 系统拿取中…→🤖 System is taking stones…
🏁 游戏结束→🏁 Game Over
<p>进入游戏后，右上角有一个<span class="kbd">💡 提示</span>开关。<strong>建议开启它</strong>，提示面板会直接告诉你「该从哪一堆拿几颗」，跟着做就能赢。熟悉之后可以随时关闭提示来挑战自己！</p>→<p>During play, the <span class="kbd">💡 Hint</span> toggle in the top-right will tell you exactly which pile and how many stones to take. <strong>It is recommended that you keep it on</strong> while learning — follow the suggestion to win, then turn it off whenever you are ready to challenge yourself!</p>
💡 提示→💡 Hint
（空）→(empty)
<h1>经典尼姆博弈</h1>→<h1>Classic Nim</h1>
<span class="game-title">经典尼姆博弈</span>→<span class="game-title">Classic Nim</span>
<p class="subtitle">体验博弈论的经典智慧 · 经典 3-5-7 配置</p>→<p class="subtitle">Experience the timeless wisdom of game theory · the classic 3·5·7 setup</p>
<p class="meta">v0.2.1 · 提示默认关闭</p>→<p class="meta">v0.2.1 · hints off by default</p>
<p class="hint">经典 3-5-7：3 堆石子，分别为 3 / 5 / 7 颗</p>→<p class="hint">Classic 3·5·7: 3 piles with 3 / 5 / 7 stones</p>
<p class="choice-hint">提示：先手玩家在「3 · 5 · 7」配置下方可必胜</p>→<p class="choice-hint">Tip: in the 3·5·7 setup the first player wins with perfect play</p>
<h2>选择先手</h2>→<h2>Choose Who Goes First</h2>
<h2>📖 经典尼姆 · 游戏规则</h2>→<h2>📖 Classic Nim · How to Play</h2>
<p class="rules-intro">尼姆博弈（Nim）是流传最广的经典数学博弈之一，据说源于中国。本作采用 3 堆配置：<strong>3 · 5 · 7</strong>。</p>→<p class="rules-intro">Nim is one of the most celebrated classical games in combinatorial game theory, and is said to have originated in China. This edition uses a 3-pile setup: <strong>3 · 5 · 7</strong>.</p>
<h3>游戏目标</h3>→<h3>Goal</h3>
<p>你和对手轮流从<strong>任意一堆石子中拿掉至少 1 颗</strong>。<strong>拿到最后一颗石子的人获胜</strong>。</p>→<p>You and your opponent alternate turns. On each turn, remove at least 1 stone from any single pile. <strong>The player who takes the last stone wins.</strong></p>
<h3>如何操作</h3>→<h3>How to Move</h3>
<li>点击上方任意一堆石子，将其「选中」。</li>→<li>Click any pile above to select it.</li>
<li>下方会出现 1 到该堆数量的按钮，点击选择要拿掉几颗。</li>→<li>Buttons numbered 1 to the pile size appear below; click one to choose how many stones to take.</li>
<li>确认后即轮到对手（系统）操作。</li>→<li>Confirm to pass the turn to the opponent (the system).</li>
<h3>轮流进行</h3>→<h3>Taking Turns</h3>
<p>你和系统交替落子。<strong>不能跳过</strong>，也不能「不拿」。每一手必须从某一堆中至少拿走 1 颗。</p>→<p>You and the system alternate turns. You cannot skip a turn, and you cannot take zero — <strong>every move must remove at least 1 stone</strong> from some pile.</p>
<h3>胜负判定</h3>→<h3>Winning</h3>
<p>当<strong>所有石堆都被拿空</strong>时，由<strong>最后一手拿取</strong>的人获胜。这就是所谓的「<strong>正常玩法</strong>」（Normal Play）。</p>→<p>When <strong>every pile is empty</strong>, the player who took the last stone wins. This is the standard <strong>Normal Play</strong> convention.</p>
<h3>本局配置</h3>→<h3>This Setup</h3>
<p>采用经典 <strong>3 · 5 · 7</strong> 配置：共 3 堆，分别有 <strong>3</strong> / <strong>5</strong> / <strong>7</strong> 颗石子。先手玩家只要掌握「<strong>Nim-sum ≠ 0</strong>」的原则即可必胜。</p>→<p>Classic <strong>3 · 5 · 7</strong> setup: 3 piles of <strong>3</strong>, <strong>5</strong>, and <strong>7</strong> stones. The first player can force a win simply by keeping the <strong>Nim-sum ≠ 0</strong>.</p>
<h3>💡 新手提示</h3>→<h3>💡 Beginner Tip</h3>
n class="hint-suggestion" id="hint-suggestion">从第 1 堆拿走 1 颗</span>→<span class="hint-suggestion" id="hint-suggestion">Take 1 from pile 1</span>
<div class="operation-hint">点击上方任意一堆开始操作</div>→<div class="operation-hint">Click any pile above to begin</div>
'<div class="pile-label">第 ' + (i + 1) + ' 堆</div>'→'<div class="pile-label">Pile ' + (i + 1) + '</div>'
'<div class="pile-count">' + count + ' 颗</div>'→'<div class="pile-count">' + count + ' stones</div>'
hint.innerHTML = '已选中 <strong>第 ' + (i + 1) + ' 堆</strong>，请选择要拿取的数量';→hint.innerHTML = '<strong>Pile ' + (i + 1) + '</strong> selected — choose how many to take';
btn.textContent = n + ' 颗';→btn.textContent = n + ' stones';
resetOperationArea('点击上方任意一堆开始操作');→resetOperationArea('Click any pile above to begin');
resetOperationArea('轮到你了，点击上方任意一堆');→resetOperationArea('Your turn — click any pile above');
resetOperationArea('系统正在思考…');→resetOperationArea('System is thinking…');
resetOperationArea('游戏结束');→resetOperationArea('Game over');
sug.innerHTML = '⚠ 当前不利，随便走一步挑战一下！';→sug.innerHTML = '⚠ Losing position — pick any move and have fun!';
sug.innerHTML = '🎯 从第 <strong>' + (i + 1) + '</strong> 堆拿走 <strong>' + (p[i] - target) + '</strong> 颗';→sug.innerHTML = '🎯 Take <strong>' + (p[i] - target) + '</strong> from pile <strong>' + (i + 1) + '</strong>';
sug.innerHTML = '🎯 当前可获胜，尝试找一步让 Nim-sum 归零';→sug.innerHTML = '🎯 Winning position — find a move that drives the Nim-sum to 0';
sug.innerHTML = '🏁 本局已结束，点击「再来一局」继续';→sug.innerHTML = '🏁 Game over — click Play Again to continue';
sug.innerHTML = '🤖 等待系统出招…';→sug.innerHTML = '🤖 Waiting for the system…';
'@

# ---- Parse data into hashtable ----
$sep = [char]0x2192
$LF = [char]10
$map = [ordered]@{}
foreach ($line in $data.Split($LF)) {
    if (-not $line) { continue }
    $idx = $line.IndexOf($sep)
    if ($idx -lt 1) { continue }
    $k = $line.Substring(0, $idx).Replace('\n', $LF)
    $v = $line.Substring($idx + 1).Replace('\n', $LF)
    $map[$k] = $v
}
'parsed entries: ' + $map.Count

# ---- Apply replacements ----
$translated = $original
$report = New-Object System.Collections.Generic.List[object]
foreach ($k in $map.Keys) {
    $count = ([regex]::Matches($translated, [regex]::Escape($k))).Count
    if ($count -gt 0) { $translated = $translated.Replace($k, [string]$map[$k]) }
    $display = if ($k.Length -gt 70) { $k.Substring(0,70) + '...' } else { $k }
    $report.Add([pscustomobject]@{ Count = $count; From = $display })
}

# ---- Sanity check + write ----
$remaining = [regex]::Matches($translated, '[一-鿿]')
'replacements (count x from):'
$report | Format-Table -AutoSize
"remaining CJK chars: $($remaining.Count)"
if ($remaining.Count -gt 0) {
    $sample = ($remaining | Select-Object -First 80 | ForEach-Object { $_.Value }) -join ''
    "first 80 remaining CJK chars: $"
}

[System.IO.File]::WriteAllBytes($src, $utf8NoBom.GetBytes($translated))
$after = [System.IO.File]::ReadAllBytes($src)
'---'
"output bytes: $($after.Length)"
$hex = ($after[0..3] | ForEach-Object { $_.ToString('X2') }) -join ' '
"first 4 bytes (hex): $hex"
$bom = ($after[0] -eq 0xEF -and $after[1] -eq 0xBB -and $after[2] -eq 0xBF)
"has BOM: $bom"
