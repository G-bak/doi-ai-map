const fs = require('fs');
const file = 'c:/Users/ajdhf/Desktop/DOI AI/index.html';
let content = fs.readFileSync(file, 'utf8');
const startIdx = content.indexOf('const popupHTML = `');
if (startIdx === -1) {
  console.log('Target not found');
  process.exit(1);
}
const endIdx = content.indexOf('`;', startIdx) + 2;

const newPopup = `const parts = (refined || addr).split(' ');
        const mainAddr = parts.slice(0, Math.min(4, parts.length)).join(' ');
        const subAddr = parts.length > 4 ? parts.slice(4).join(' ') : '검색된 위치';

        const popupHTML = \`
          <div class="flex flex-col bg-white rounded-[12px] shadow-[0_8px_30px_-4px_rgba(0,0,0,0.12)] border border-slate-200/60 overflow-hidden w-[280px]">
            <div class="p-4 flex flex-col gap-1.5">
              <span class="text-[0.92rem] font-bold text-slate-800 tracking-tight leading-snug">
                \${mainAddr}
              </span>
              \${subAddr ? \\\`<span class="text-[0.8rem] text-slate-500 font-medium tracking-tight">\${subAddr}</span>\\\` : ''}
            </div>
            <div class="bg-blue-50/50 border-t border-slate-100 px-4 py-2.5 flex items-center justify-between cursor-pointer hover:bg-blue-50 transition-colors group">
              <div class="flex items-center gap-2">
                <div class="relative flex items-center justify-center">
                  <div class="absolute w-2.5 h-2.5 rounded-full bg-blue-400 animate-ping opacity-75"></div>
                  <div class="relative w-1.5 h-1.5 rounded-full bg-blue-600"></div>
                </div>
                <span class="text-[0.68rem] font-bold text-blue-600 tracking-widest uppercase">3D Street View</span>
              </div>
              <button class="text-slate-400 group-hover:text-blue-600 transition-colors">
                <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </button>
            </div>
          </div>
        \`;`;

content = content.substring(0, startIdx) + newPopup + content.substring(endIdx);
fs.writeFileSync(file, content, 'utf8');
console.log('Replaced successfully');
