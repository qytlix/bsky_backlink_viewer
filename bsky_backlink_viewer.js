// ==UserScript==
// @name         Bluesky Backlinks Viewer
// @namespace    bsky-backlinks
// @version      1.0
// @match        https://bsky.app/*
// @grant        GM_xmlhttpRequest
// @connect      constellation.microcosm.blue
// @description  我还是想看
// ==/UserScript==

// Use UTF-8

/**
 * 对于想改代码的人：
 * 标注了⭐的地方可以自定义，不会破坏逻辑。
 * 
 * For those who want to change code:
 * The code marked with ⭐ can be customized and
 * will not break this script. Please use translater
 * if you cannot read Chinese comments.
 */
(function () {
    "use strict";

    function getPostURI() {
        const parts = location.pathname.split("/");
        const handle = parts[2];
        const rkey = parts[4];
        return `at://${handle}/app.bsky.feed.post/${rkey}`;
    }

    function createButton() {  // ⭐可以自定义按钮样式
        /**
         * 把原本按钮的html丢给ai,然后帮我写出来了这个w
         * 总之就是样式一样了w
         */
        // 1. 创建按钮核心元素
        const btn = document.createElement('button');
        
        // 2. 设置按钮的核心属性
        btn.setAttribute('aria-label', 'backlink button');
        btn.setAttribute('aria-pressed', 'false');
        btn.setAttribute('role', 'button');
        btn.setAttribute('tabindex', '0');
        btn.setAttribute('class', 'css-g5y9jx r-1loqt21 r-1otgn73');
        btn.setAttribute('type', 'button');
        // 设置按钮ID
        btn.id = "bsky-backlink-btn";
        
        // 3. 设置按钮的内联样式
        btn.style.justifyContent = 'center';
        btn.style.borderRadius = '999px';
        btn.style.flexDirection = 'row';
        btn.style.alignItems = 'center';
        btn.style.gap = '4px';
        btn.style.backgroundColor = 'rgba(0, 0, 0, 0)';
        btn.style.padding = '5px';

        // 4. 创建 SVG 容器 div
        const svgContainer = document.createElement('div');
        svgContainer.className = 'css-g5y9jx';

        // 5. 创建 SVG 元素（替换为你指定的内容）
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('width', '22');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('height', '22');
        svg.setAttribute('style', 'color: rgb(111, 131, 159); pointer-events: none;');
        
        // 设置新的 SVG 内部内容（两个圆形）
        svg.innerHTML = `
            <circle cx="12" cy="12" r="8" fill="#6F839F" fill-opacity="1"/>
            <circle cx="12" cy="12" r="4" fill="#FFFFFF" fill-opacity="1"/>
        `;

        // 6. 创建两个背景装饰 div
        const bgDiv1 = document.createElement('div');
        bgDiv1.className = 'css-g5y9jx';
        bgDiv1.style.position = 'absolute';
        bgDiv1.style.backgroundColor = 'rgb(236, 72, 153)';
        bgDiv1.style.top = '0px';
        bgDiv1.style.left = '0px';
        bgDiv1.style.width = '22px';
        bgDiv1.style.height = '22px';
        bgDiv1.style.zIndex = '-1';
        bgDiv1.style.pointerEvents = 'none';
        bgDiv1.style.borderRadius = '11px';
        bgDiv1.style.opacity = '0';

        const bgDiv2 = document.createElement('div');
        bgDiv2.className = 'css-g5y9jx';
        bgDiv2.style.position = 'absolute';
        bgDiv2.style.backgroundColor = 'rgb(21, 29, 40)';
        bgDiv2.style.top = '0px';
        bgDiv2.style.left = '0px';
        bgDiv2.style.width = '22px';
        bgDiv2.style.height = '22px';
        bgDiv2.style.zIndex = '-1';
        bgDiv2.style.pointerEvents = 'none';
        bgDiv2.style.borderRadius = '11px';
        bgDiv2.style.opacity = '0';

        const countContainer = document.createElement('div');
        countContainer.className = 'css-g5y9jx';
        
        const innerCountContainer = document.createElement('div');
        innerCountContainer.className = 'css-g5y9jx';
        
        const countText = document.createElement('div');
        countText.dir = 'auto';
        countText.className = 'css-146c3p1';
        countText.style.color = 'rgb(111, 131, 159)';
        countText.style.fontSize = '15px';
        countText.style.letterSpacing = '0px';
        countText.style.fontWeight = '400';
        countText.style.userSelect = 'none';
        countText.style.fontFamily = 'InterVariable, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"';
        countText.style.fontVariant = 'no-contextual';
        countText.textContent = '溯';

        // 8. 组装所有元素
        svgContainer.appendChild(svg);
        svgContainer.appendChild(bgDiv1);
        svgContainer.appendChild(bgDiv2);
        
        innerCountContainer.appendChild(countText);
        countContainer.appendChild(innerCountContainer);
        
        btn.appendChild(svgContainer);
        btn.appendChild(countContainer);

        // 9. 设置点击事件（替换为 switchPanel）
        btn.onclick = switchPanel;

        return btn;
    }

    function createPanel() {  // ⭐可以自定义面板样式
        let panel = document.getElementById("bsky-backlink-panel");
        if (panel) {
            panel.style.display = "block";
            return panel;
        }

        panel = document.createElement("div");
        panel.id = "bsky-backlink-panel";

        panel.style.position = "fixed";
        panel.style.right = "20px";
        panel.style.top = "80px";
        panel.style.width = "400px";
        panel.style.height = "600px";
        panel.style.overflow = "auto";
        panel.style.background = "#111";
        panel.style.color = "white";
        panel.style.zIndex = 9999;
        panel.style.padding = "10px";
        panel.style.border = "1px solid #444";

        document.body.appendChild(panel);

        return panel;
    }

    // 控制开关
    let isSwitchOn = false;
    let flagUrlChange = false;
    async function openPanel() {
        isSwitchOn = true;
        const panel = createPanel();

        let infoWeb = document.getElementById("bsky-backlink-info-web");
        if (infoWeb) {
            // 检测是否有变化
            if (flagUrlChange) {
                // 重载infoWeb
                const uri = getPostURI();
                infoWeb.src = `https://pdsls.dev/${uri}`;
            }
            return;
        }
        infoWeb = document.createElement("iframe");
        infoWeb.id = "bsky-backlink-info-web";

        const uri = getPostURI();
        infoWeb.src = `https://pdsls.dev/${uri}`;

        infoWeb.width = "100%";
        infoWeb.height = "600px";
        infoWeb.title = "backlinks from pdsls";
        console.log("正在添加infoWeb");

        infoWeb.addEventListener("load", () => {
            console.log("backlinks from pdsls loaded");
        });
        infoWeb.addEventListener("error", (e) => {
            console.error("iframe backlinks from pdsls falied: ", e);
            const errorTip = document.createElement("div");
            errorTip.style.color = "red";
            errorTip.textContent = "backlinks from pdsls falied";
            panel.appendChild(errorTip);
        });
        panel.appendChild(infoWeb);
    }

    function closePanel() {
        isSwitchOn = false;
        let panel = document.getElementById("bsky-backlink-panel");
        if (panel) {
                panel.style.display = "none";
        } else {
            console.log("no element bsky-backlink-panel");
        }
    }

    function switchPanel() {
        if (!isSwitchOn) {
            openPanel();
        } else {
            closePanel();
        }
    }

    function injectButton() {  // ⭐可以自定义插入位置
        console.log("injectButton start");

        // 找到位置
        const headers = document.querySelectorAll('div[style*="width: 100%; border-bottom-width: 1px; flex-direction: row; align-items: center; gap: 8px; position: sticky; top: 0px; z-index: 10;"]');  // ⭐插入位置

        if (!headers.length > 0) {
            console.error("headers not found");
            return;
        }
        // 神奇的操作，bsky好像把最近display的放在最后面了
        const header = headers[headers.length - 1];

        let oldBtn = document.getElementById("bsky-backlink-btn")
        if (oldBtn) {
            // 移动btn到新的位置
            header.append(oldBtn);
            console.log("move old btn");
        } else {
            const btn = createButton();
            header.append(btn);
        }
    }

    function isBskyPostPage(url) {
        // 判断url是否match
        // 这个格式：https://bsky.app/profile/*/post/*
        const pattern = /^https:\/\/bsky\.app\/profile\/[^\/]+\/post\/[^\/]+/;
        if (pattern.test(url)) {
            console.log("URL Match!");
            return true;
        } else {
            console.log("URL Not post page!");
            return false;
        }
    }

    function bussiness(url) {
        if (isBskyPostPage(url)) {
            injectButton();
        } else {
            closePanel();
        }
        // else thing coming soon?
    }

    // 由于bsky跳转网页不刷新，做出以下调整
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;

    history.pushState = function(...args) {
        originalPushState.apply(this, args);
        window.dispatchEvent(new Event('urlChange'));
    };

    history.replaceState = function(...args) {
        originalReplaceState.apply(this, args);
        window.dispatchEvent(new Event('urlChange'));
    };
    // 以上内容相当于写了一个装饰器，在url变动的时候发送 Event('urlChange')

    // 匹配回调函数
    window.addEventListener('popstate', handleUrlChange);
    window.addEventListener('urlChange', handleUrlChange);

    let timeoutId = null;
    const timeoutTime = 500;  // ⭐可以自定义按钮出现时间，单位毫秒，太快可能有问题
    function handleUrlChange() {
        const currentUrl = window.location.href;
        flagUrlChange = true;
        console.log('URL发生变化：', currentUrl);
        
        if (timeoutId) {
            clearTimeout(timeoutId);
        }

        timeoutId = setTimeout(() => {
            bussiness(currentUrl);
        }, timeoutTime);
    }
})();