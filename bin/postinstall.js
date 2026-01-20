#!/usr/bin/env node

/**
 * postinstall 脚本 - 安装后的检查和提示
 */

const { execSync, spawn } = require('child_process');

console.log('');
console.log('🎉 agent-stealth-browser 安装完成!');
console.log('');

// 检查 Python 依赖
function checkPythonDeps() {
    // 跨平台 Python 命令
    const pythonCommands = process.platform === 'win32' 
        ? ['py', 'python', 'python3']
        : ['python3', 'python'];
    
    for (const cmd of pythonCommands) {
        try {
            execSync(`${cmd} --version`, { stdio: 'pipe' });
            
            // 检查必要的 Python 包
            const deps = ['mcp', 'playwright'];
            const missing = [];
            
            for (const dep of deps) {
                try {
                    execSync(`${cmd} -c "import ${dep}"`, { stdio: 'pipe' });
                } catch {
                    missing.push(dep);
                }
            }
            
            if (missing.length > 0) {
                console.log('⚠️  缺少以下 Python 依赖:');
                console.log('');
                console.log(`   pip install ${missing.join(' ')}`);
                console.log('');
                if (missing.includes('playwright')) {
                    console.log('   playwright install chromium');
                    console.log('');
                }
            } else {
                console.log('✅ Python 依赖检查通过');
            }
            
            // 检查可选的 stealth
            try {
                execSync(`${cmd} -c "import playwright_stealth"`, { stdio: 'pipe' });
                console.log('✅ playwright-stealth 已安装（增强反检测）');
            } catch {
                console.log('💡 可选: pip install playwright-stealth （增强反检测能力）');
            }
            
            return;
        } catch {
            continue;
        }
    }
    
    console.log('❌ 未找到 Python，请安装 Python 3.10+');
}

console.log('📋 检查依赖...');
console.log('');
checkPythonDeps();

console.log('');
console.log('📖 使用方法:');
console.log('');
console.log('   1. 配置 MCP Client (如 Claude Desktop):');
console.log('');
console.log('      {');
console.log('        "mcpServers": {');
console.log('          "stealth-browser": {');
console.log('            "command": "npx",');
console.log('            "args": ["agent-stealth-browser"]');
console.log('          }');
console.log('        }');
console.log('      }');
console.log('');
console.log('   2. 或者使用 uvx (推荐):');
console.log('');
console.log('      {');
console.log('        "mcpServers": {');
console.log('          "stealth-browser": {');
console.log('            "command": "uvx",');
console.log('            "args": ["agent-stealth-browser"]');
console.log('          }');
console.log('        }');
console.log('      }');
console.log('');
console.log('🚀 开始使用吧!');
console.log('');
