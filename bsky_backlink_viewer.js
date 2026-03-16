// ==UserScript==
// @name         Bluesky Backlinks Viewer
// @namespace    bsky-backlinks
// @version      0.1
// @match        https://bsky.app/profile/*/post/*
// @grant        GM_xmlhttpRequest
// @connect      constellation.microcosm.blue
// @description  我还是想看
// ==/UserScript==

(function () {
    "use strict";

    function getPostURI() {
        const parts = location.pathname.split("/");
        const handle = parts[2];
        const rkey = parts[4];
        return `at://${handle}/app.bsky.feed.post/${rkey}`;
    }

    function createButton() {
        // 备用方案
        const btn = document.createElement("button");
        btn.textContent = "Backlinks";
        btn.style.marginLeft = "10px";
        btn.style.padding = "6px";
        btn.style.background = "#0085ff";
        btn.style.color = "white";
        btn.style.borderRadius = "6px";
        btn.style.cursor = "pointer";

        btn.onclick = openPanel;

        return btn;
    }

    function createPanel() {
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

    async function openPanel() {
        const panel = createPanel();

        let infoWeb = document.getElementById("bsky-backlink-info-web");
        if (infoWeb) {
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
        let panel = document.getElementById("bsky-backlink-panel");
        if (panel) {
                panel.style.display = "none";
        } else {
            console.error("no element bsky-backlink-panel");
        }
    }

    // 控制开关
    let isSwitchOn = false;
    function switchPanel() {
        if (!isSwitchOn) {
            openPanel();
        } else {
            closePanel();
        }
        isSwitchOn = !isSwitchOn;
    }

    function injectButton() {
        const header = document.querySelector('div[style*="flex-direction: row; justify-content: space-between"]');

        if (!header) return;

        if (document.getElementById("bsky-backlink-btn")) return;

        const templateBtn = header.querySelector('[data-testid="replyBtn"]');
        if (templateBtn) {
            // 如果可以复用，就复用
            const btn = templateBtn.cloneNode(true);
            btn.removeAttribute('data-testid');
            btn.setAttribute('aria-label', 'backlink');
            btn.type = 'button';

            const countText = btn.querySelector('.css-146c3p1');
            if (countText) {
                countText.textContent = '溯';
            }

            const svg = btn.querySelector('svg');
            if (svg) {
                svg.setAttribute('fill', 'none');
                svg.setAttribute('width', '22');
                svg.setAttribute('viewBox', '0 0 24 24');
                svg.setAttribute('height', '22');
                svg.setAttribute('style', 'color: rgb(111, 131, 159); pointer-events: none;');
                
                svg.innerHTML = `
                    <circle cx="12" cy="12" r="8" fill="#6F839F" fill-opacity="1"/>
                    <circle cx="12" cy="12" r="4" fill="#FFFFFF" fill-opacity="1"/>
                `;
            }
            btn.onclick = switchPanel;
            btn.id = "bsky-backlink-btn";

            header.prepend(btn);

        } else {
            const btn = createButton();
            btn.id = "bsky-backlink-btn";

            header.prepend(btn);
        }
    }

    setInterval(injectButton, 2000);

})();