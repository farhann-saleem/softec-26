// LocalStorage history manager for the Extension Popup
function getHistory() {
    try { return JSON.parse(localStorage.getItem('runway_ext_history') || '[]'); } 
    catch(e) { return []; }
}
function saveHistory(item) {
    let hist = getHistory();
    hist.unshift(item); // add to top
    if(hist.length > 20) hist.pop(); // keep last 20 emails logged
    localStorage.setItem('runway_ext_history', JSON.stringify(hist));
    renderHistory();
}
function clearHistory() {
    localStorage.removeItem('runway_ext_history');
    renderHistory();
}

function renderHistory() {
    const list = document.getElementById('history-list');
    const hist = getHistory();
    document.getElementById('history-count').innerText = hist.length;
    
    if (hist.length === 0) {
        list.innerHTML = '<div class="text-center text-xs text-gray-400 py-6 italic border border-dashed border-gray-300 rounded-lg bg-gray-50/50">Your clipped emails will appear here.</div>';
        return;
    }

    list.innerHTML = hist.map(h => `
        <div class="bg-white border text-left border-gray-200 rounded-md p-3 hover:border-blue-300 transition-colors shadow-sm relative overflow-hidden group">
            <div class="absolute left-0 top-0 bottom-0 w-1 bg-green-400"></div>
            <div class="flex items-center justify-between mb-1 pl-1">
                <span class="text-[9px] font-black text-green-600 bg-green-50 px-1.5 py-0.5 rounded leading-none uppercase tracking-wide">✓ Sent to app</span>
                <span class="text-[9px] font-medium text-gray-400">${h.date}</span>
            </div>
            <div class="text-[13px] font-bold text-gray-800 line-clamp-1 mb-0.5 pl-1 leading-snug">${h.subject}</div>
            <div class="text-[10px] text-gray-500 line-clamp-1 pl-1 font-medium">${h.sender}</div>
        </div>
    `).join('');
}

// Initial render
document.addEventListener('DOMContentLoaded', renderHistory);
document.getElementById('clear-history-btn').addEventListener('click', clearHistory);

function scrapeGmailDOM() {
    try {
        let subjectNode = document.querySelector('h2.hP');
        let subject = subjectNode ? subjectNode.innerText : "Email Snippet";
        
        // Grab sender logic
        let senderNode = document.querySelector('span[email]');
        let sender = senderNode ? senderNode.getAttribute('email') : "unknown@gmail.com";
        
        let bodyNodes = document.querySelectorAll('.a3s');
        let body = "";
        if (bodyNodes.length > 0) {
            body = bodyNodes[bodyNodes.length - 1].innerText;
        } else {
            // Fallback strategy if we aren't exactly on a deep email thread
            body = document.body.innerText.substring(0, 3000); 
        }
        
        return {
            id: "gmail_ext_" + Date.now().toString().substring(5),
            subject: subject.trim(),
            sender: sender.trim(),
            received_at: new Date().toISOString(),
            body: body.trim()
        };
    } catch(e) {
        return null; // Return null so extension catches error cleanly
    }
}

document.getElementById('import-btn').addEventListener('click', async () => {
    const btn = document.getElementById('import-btn');
    const sourceName = document.getElementById('source-name').value || "Extension";

    // Animated loading spinner
    btn.innerHTML = `<svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline flex-shrink-0" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> <span class="font-bold">Syncing...</span>`;
    btn.disabled = true;
    btn.classList.add('opacity-90', 'cursor-not-allowed');

    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
        chrome.scripting.executeScript(
            { target: {tabId: tabs[0].id}, function: scrapeGmailDOM },
            async (injectionResults) => {
                if(!injectionResults || !injectionResults[0] || !injectionResults[0].result) {
                    showStatus('error', '⚠️ Could not read body. Are you on a Gmail email?');
                    resetBtn();
                    return;
                }
                const emailRaw = injectionResults[0].result;
                
                try {
                    // Send to backend
                    const response = await fetch('http://127.0.0.1:8000/import_email', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ source_name: sourceName, email: emailRaw })
                    });

                    if (!response.ok) {
                        throw new Error("Port 8000 refused. Is FastAPI running?");
                    }
                    
                    showStatus('success', '✓ Pushed to Next.js App');
                    
                    // Push to the visual UI list
                    saveHistory({
                        subject: emailRaw.subject,
                        sender: emailRaw.sender,
                        date: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                    });

                    resetBtn();
                } catch (e) {
                    showStatus('error', '❌ Error: ' + e.message);
                    resetBtn();
                }
            }
        );
    });
});

function showStatus(type, msg) {
    const status = document.getElementById('status');
    status.innerText = msg;
    status.className = 'mt-3 mb-1 text-center text-[10px] font-bold uppercase tracking-wider rounded-md p-2 transition-all';
    if(type === 'error') status.classList.add('bg-red-50', 'text-red-600', 'border', 'border-red-100');
    if(type === 'success') status.classList.add('bg-green-50', 'text-green-600', 'border', 'border-green-100');
}

function resetBtn() {
    const btn = document.getElementById('import-btn');
    btn.innerHTML = `<span class="group-hover:translate-x-0.5 transition-transform">Clip Visible Email</span>`;
    btn.disabled = false;
    btn.classList.remove('opacity-90', 'cursor-not-allowed');
}
