# 随记

在 Obsidian 里随手写一段文字。点侧栏的方框铅笔图标，或在命令面板搜索「打开随记」，即可打开标签页并开始输入。也可以在「设置 → 快捷键」里为该命令绑定快捷键。

正文只在当前插件会话的内存中保留。切换或关闭标签页后，重新打开随记可以接着写。退出 Obsidian、切换库或停用插件时，内容会清空。编辑区采用 Vercel Labs UI SDK 的 Textarea，支持原生多行文本编辑。

## 安装

将 `main.js`、`manifest.json` 和 `styles.css` 复制到目标库的 `.obsidian/plugins/suiji/` 目录。重新加载 Obsidian 后，在「设置 → 第三方插件」中启用「随记」。

## 开发

```sh
npm install
npm run build
npm run lint
```

运行 `npm run dev` 可以监听源码变化并生成 `main.js`。
