async function testAPI() {
    try {
        const response = await fetch('/api/test');
        const data = await response.json();
        document.getElementById('apiResult').innerHTML = `
            <div class="alert alert-success">
                <strong>✅ API Working!</strong><br>
                ${data.message}<br>
                Time: ${data.timestamp}
            </div>
        `;
    } catch (error) {
        document.getElementById('apiResult').innerHTML = `
            <div class="alert alert-danger">
                <strong>❌ API Error!</strong><br>
                ${error.message}
            </div>
        `;
    }
}

async function checkHealth() {
    try {
        const response = await fetch('/api/health');
        const data = await response.json();
        document.getElementById('apiResult').innerHTML = `
            <div class="alert alert-info">
                <strong>🔧 System Health</strong><br>
                Status: ${data.status}<br>
                Service: ${data.service}<br>
                Port: ${data.port}
            </div>
        `;
    } catch (error) {
        document.getElementById('apiResult').innerHTML = `
            <div class="alert alert-danger">
                <strong>❌ Health Check Failed!</strong><br>
                ${error.message}
            </div>
        `;
    }
}