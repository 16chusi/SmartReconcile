// 在浏览器控制台运行此代码来调试 Wails PDF 问题
// 用法: 复制粘贴到浏览器控制台 (F12) 并回车

console.log('=== PDF 调试工具已加载 ===');

async function debugPDF(fileId = 5) {
    console.log(`\n=== 调试 PDF 文件ID: ${fileId} ===`);

    // 1. 检查 Wails 运行时
    console.log('\n1. 检查 Wails 运行时:');
    if (typeof window.go === 'undefined') {
        console.error('❌ window.go 未定义 - Wails 未运行!');
        return;
    }
    console.log('✅ window.go 存在');

    if (typeof window.go.main === 'undefined') {
        console.error('❌ window.go.main 未定义');
        return;
    }
    console.log('✅ window.go.main 存在');

    if (typeof window.go.main.App === 'undefined') {
        console.error('❌ window.go.main.App 未定义');
        return;
    }
    console.log('✅ window.go.main.App 存在');

    // 2. 直接调用 Wails 方法
    console.log('\n2. 直接调用 GetStatementFileContent:');
    try {
        const result = await window.go.main.App.GetStatementFileContent(fileId);
        console.log('✅ 调用成功');
        console.log('   - 类型:', typeof result);
        console.log('   - 构造函数:', result?.constructor?.name);
        console.log('   - 长度:', result?.length);
        console.log('   - 是否为数组:', Array.isArray(result));

        if (result && result.length > 0) {
            console.log('   - 前4字节:', String.fromCharCode(...result.slice(0, 4)));
            console.log('   - 前10字节:', Array.from(result.slice(0, 10)));

            // 3. 尝试创建 Blob
            console.log('\n3. 创建 Blob:');
            const uint8Array = new Uint8Array(result);
            const blob = new Blob([uint8Array], { type: 'application/pdf' });
            console.log('✅ Blob 创建成功');
            console.log('   - 大小:', blob.size);
            console.log('   - 类型:', blob.type);

            // 4. 创建 URL 并打开
            console.log('\n4. 创建 Blob URL:');
            const url = URL.createObjectURL(blob);
            console.log('✅ URL 创建成功:', url);

            // 5. 在新窗口打开
            console.log('\n5. 在新窗口打开 PDF:');
            window.open(url, '_blank');
            console.log('✅ 已打开新窗口');

            // 6. 创建下载链接
            console.log('\n6. 创建下载链接:');
            const a = document.createElement('a');
            a.href = url;
            a.download = `debug_file_${fileId}.pdf`;
            a.textContent = '📥 下载 PDF';
            a.style.cssText = 'display:block;margin:10px;padding:10px;background:#28a745;color:white;text-align:center;border-radius:4px;text-decoration:none;';
            console.log('✅ 下载链接已创建，请查看页面');

            // 添加到页面
            const debugDiv = document.createElement('div');
            debugDiv.style.cssText = 'position:fixed;top:10px;right:10px;background:white;border:2px solid #28a745;padding:15px;z-index:999999;max-width:300px;box-shadow:0 0 10px rgba(0,0,0,0.3);';
            debugDiv.innerHTML = `<h3 style="margin:0 0 10px 0;color:#28a745;">✅ PDF 调试成功</h3><p style="margin:5px 0;">文件ID: ${fileId}</p><p style="margin:5px 0;">大小: ${blob.size} 字节</p>`;
            debugDiv.appendChild(a);
            document.body.appendChild(debugDiv);

        } else {
            console.error('❌ 返回数据为空!');
        }

    } catch (error) {
        console.error('❌ 调用失败:', error);
    }
}

// 添加到全局
window.debugPDF = debugPDF;
console.log('已加载 debugPDF() 函数，输入 debugPDF(5) 开始调试');
