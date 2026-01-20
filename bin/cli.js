#!/usr/bin/env node

/**
 * Agent Stealth Browser - CLI 入口
 * 
 * 这个脚本是 npm 包的入口，会调用 Python 实现的 MCP Server。
 * 使用方式: npx agent-stealth-browser
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

// Python 包的入口
const pythonScript = path.join(__dirname, '..', 'src', 'agent_stealth_browser', 'server.py');

// 检查 Python 脚本是否存在
if (!fs.existsSync(pythonScript)) {
    console.error('❌ 错误: 找不到 Python 脚本:', pythonScript);
    console.error('请确保正确安装了包。');
    process.exit(1);
}

// 尝试不同的 Python 命令 (跨平台支持)
const pythonCommands = process.platform === 'win32' 
    ? ['py', 'python', 'python3']  // Windows 优先使用 py launcher
    : ['python3', 'python'];        // macOS/Linux

async function findPython() {
    for (const cmd of pythonCommands) {
        try {
            const result = spawn(cmd, ['--version'], { stdio: 'pipe' });
            await new Promise((resolve, reject) => {
                result.on('close', (code) => {
                    if (code === 0) resolve(cmd);
                    else reject();
                });
                result.on('error', reject);
            });
            return cmd;
        } catch {
            continue;
        }
    }
    return null;
}

async function main() {
    const pythonCmd = await findPython();
    
    if (!pythonCmd) {
        console.error('❌ 错误: 找不到 Python 解释器');
        console.error('请安装 Python 3.10+ 并确保在 PATH 中。');
        process.exit(1);
    }

    // 启动 Python MCP Server
    const server = spawn(pythonCmd, [pythonScript], {
        stdio: ['inherit', 'inherit', 'inherit'],
        env: { ...process.env }
    });

    server.on('error', (err) => {
        console.error('❌ 启动失败:', err.message);
        process.exit(1);
    });

    server.on('close', (code) => {
        process.exit(code || 0);
    });

    // 处理退出信号
    process.on('SIGINT', () => {
        server.kill('SIGINT');
    });
    process.on('SIGTERM', () => {
        server.kill('SIGTERM');
    });
}

main();
