# Anthropic fonts (self-hosted, latin only)

拷贝自 `claude_web/src/assets/fonts/anthropic/`（D-115），只带 Sans / Serif 两个拉丁面：

- `AnthropicSans-Variable.woff2`（300–800 可变）
- `AnthropicSerif-Variable.woff2`（300–800 可变）

在 `src/styles/fonts-anthropic.css` 里用 `@font-face` 声明，`font-weight: 300 800` 范围不要改
（改成固定字重会丢中间权重）。这两个文件**不含 CJK 字形**，中文由 token 里的系统字体回退。

字体文件是 Anthropic 资产、非开源发行版，与 claude_web 同一处理方式；升级时两边同步替换。
