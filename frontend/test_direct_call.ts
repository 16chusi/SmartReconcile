// 用于测试前端直接调用 Wails 绑定
// 在浏览器控制台运行此代码来测试

import { GetStatementFileContent } from './wailsjs/go/main/App';

async function testPDFLoad() {
    console.log('=== 测试 PDF 加载 ===');

    // 测试文件ID 5
    const fileId = 5;
    console.log('测试文件ID:', fileId);

    try {
        console.log('调用 GetStatementFileContent...');
        const result = await GetStatementFileContent(fileId);

        console.log('返回结果类型:', typeof result);
        console.log('返回结果构造函数:', result?.constructor?.name);
        console.log('返回结果长度:', result?.length);

        if (!result || result.length === 0) {
            console.error('❌ 返回数据为空!');
            return;
        }

        console.log('✅ 成功获取数据，长度:', result.length);

        // 检查前几个字节
        const firstBytes = result.slice(0, 4);
        console.log('前4字节数值:', firstBytes);
        console.log('前4字节转字符:', String.fromCharCode(...firstBytes));

        // 尝试创建 Blob
        const uint8Array = new Uint8Array(result);
        console.log('Uint8Array 长度:', uint8Array.length);

        const blob = new Blob([uint8Array], { type: 'application/pdf' });
        console.log('Blob 创建成功，大小:', blob.size, '类型:', blob.type);

        const url = URL.createObjectURL(blob);
        console.log('Blob URL:', url);

        // 尝试在新窗口打开
        window.open(url, '_blank');
        console.log('✅ 已在新窗口打开 PDF');

    } catch (error) {
        console.error('❌ 测试失败:', error);
    }
}

// 导出以便在控制台调用
window.testPDFLoad = testPDFLoad;
console.log('testPDFLoad 函数已加载到 window 对象');
