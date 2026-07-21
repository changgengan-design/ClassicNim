# 经典尼姆博弈 · Classic Nim

一个用 HTML / CSS / JavaScript 实现的经典尼姆博弈（Classic Nim）网页小游戏。

## 🎮 玩法

- 双方轮流从若干堆石子中拿走任意数量的石子（至少 1 颗）
- 每轮只能从 **同一堆** 拿石子
- 拿到 **最后一颗石子** 的玩家获胜
- 内置 AI 对手，可选择多种难度

## 📂 文件结构

```
.
├── outputs/
│   └── nim-game.html     # 🎯 最终可直接打开玩的游戏（独立单文件）
└── work/
    ├── gen-nim.ps1       # 生成 HTML 的 PowerShell 脚本
    ├── extracted.js      # 从脚本中抽取的 JS 源码
    ├── extracted-utf8.js # UTF-8 编码版本
    ├── js-final.js       # 最终 JS 源码
    └── ai-smoke.js       # AI 逻辑冒烟测试
```

## 🚀 运行方式

直接双击打开 `outputs/nim-game.html` 即可在浏览器中游玩，无需任何依赖。

## ✨ 特性

- 🎨 现代化渐变 UI
- 🤖 内置多种 AI 难度
- 📱 响应式布局
- 🀄 完整中文界面

## 📜 License

MIT
