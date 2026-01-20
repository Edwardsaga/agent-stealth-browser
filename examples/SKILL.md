# Agent Stealth Browser 测试网页浏览技能

## 概述

此技能演示如何使用 `agent-stealth-browser` MCP 工具浏览和交互任意网页。

## 前置条件

- 已配置 `agent-stealth-browser` MCP 服务
- MCP 配置示例:
  ```json
  {
    "mcpServers": {
      "stealth-browser": {
        "command": "uvx",
        "args": ["agent-stealth-browser"]
      }
    }
  }
  ```

## 基础浏览流程

### 步骤 1: 导航到目标网页

```
使用 browser_navigate 工具:
- url: 目标网页 URL
- wait_until: "domcontentloaded" (默认) 或 "load" 或 "networkidle"
```

### 步骤 2: 获取页面快照

```
使用 browser_snapshot 工具:
- 返回页面所有可交互元素
- 元素格式: @e1 button "提交"
- 记住 @ref 用于后续操作
```

### 步骤 3: 与元素交互

根据快照中的 @ref 进行操作:

```
点击: browser_click {"target": "@e1"}
填写: browser_fill {"target": "@e2", "text": "内容"}
输入: browser_type {"target": "@e2", "text": "内容", "delay": 50}
按键: browser_press {"key": "Enter"}
悬停: browser_hover {"target": "@e3"}
滚动: browser_scroll {"direction": "down", "amount": 500}
```

### 步骤 4: 获取信息

```
获取元素文本: browser_get {"what": "text", "target": "@e1"}
获取页面 URL: browser_get {"what": "url"}
获取页面标题: browser_get {"what": "title"}
截图: browser_screenshot {"full_page": false}
```

## 示例任务: 浏览 Example.com

### 对话示例

**用户**: 帮我打开 example.com 并告诉我页面上有什么

**AI 执行流程**:

1. 导航到页面
   ```
   browser_navigate: {"url": "https://example.com"}
   ```

2. 获取快照
   ```
   browser_snapshot: {}
   ```
   
3. 分析结果，向用户报告页面内容

**用户**: 点击页面上的 "More information" 链接

**AI 执行流程**:

1. 点击目标元素
   ```
   browser_click: {"target": "@e1"}  // 假设 @e1 是目标链接
   ```

2. 等待页面加载
   ```
   browser_wait: {"ms": 2000}
   ```

3. 获取新页面快照
   ```
   browser_snapshot: {}
   ```

## 示例任务: 表单填写

### 对话示例

**用户**: 帮我在登录页面填写用户名 "test" 和密码 "123456"

**AI 执行流程**:

1. 获取页面快照找到输入框
   ```
   browser_snapshot: {}
   ```
   
   假设返回:
   ```
   @e1 textbox "用户名" [placeholder="请输入用户名"]
   @e2 textbox "密码" [type=password]
   @e3 button "登录"
   ```

2. 填写表单
   ```
   browser_fill: {"target": "@e1", "text": "test"}
   browser_fill: {"target": "@e2", "text": "123456"}
   ```

3. 点击提交
   ```
   browser_click: {"target": "@e3"}
   ```

## 示例任务: 保持登录状态

### 保存 Cookies

登录成功后:
```
browser_cookies_save: {"domain": "example"}
```

### 下次恢复登录

```
browser_navigate: {"url": "https://example.com"}
browser_cookies_load: {"domain": "example"}
browser_navigate: {"url": "https://example.com"}  // 刷新应用 cookies
```

## 常用技巧

### 1. 元素找不到时

- 先滚动页面: `browser_scroll: {"direction": "down", "amount": 500}`
- 重新获取快照: `browser_snapshot: {}`

### 2. 需要等待加载

- 等待固定时间: `browser_wait: {"ms": 2000}`
- 等待元素出现: `browser_wait: {"selector": ".success-message"}`

### 3. 执行自定义 JS

```
browser_eval: {"script": "document.title"}
browser_eval: {"script": "window.scrollTo(0, document.body.scrollHeight)"}
```

### 4. 结束使用

```
browser_close: {}
```

## 注意事项

1. **Stealth 模式**: 此工具自动启用反检测，适合需要绕过验证的网站
2. **跨平台**: 自动适配 Windows/macOS/Linux，无需额外配置
3. **元素引用**: @ref 在每次 snapshot 后会重新生成，操作前应获取最新快照
4. **Cookie 存储**: 保存在 `~/.agent_stealth_browser/cookies/` 目录
