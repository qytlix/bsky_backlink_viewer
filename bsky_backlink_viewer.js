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
        const btn = document.createElement("button");
        btn.textContent = "Show Backlinks";
        btn.style.marginLeft = "10px";
        btn.style.padding = "6px";
        btn.style.background = "#0085ff";
        btn.style.color = "white";
        btn.style.borderRadius = "6px";
        btn.style.cursor = "pointer";

        btn.onclick = openPanel;

        return btn;
    }

    function createLinkButton() {
        // 创建超链接式按钮
        const lnk = document.createElement("a");
        
        lnk.href = "javascript:void(0)";
        lnk.onclick = function() {
            openPanel();
            return false;
        };

        // TODO 找到字体style
        lnk.className = "";
        
        return lnk;
    }

    function createPanel() {
        let panel = document.getElementById("bsky-backlink-panel");
        if (panel) return panel;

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

    function fetchBacklinks(type, source) {

        return new Promise((resolve) => {

            const uri = encodeURIComponent(getPostURI());

            const url =
                `https://constellation.microcosm.blue/xrpc/blue.microcosm.links.getBacklinks` +
                `?subject=${uri}&source=${source}`;

            GM_xmlhttpRequest({
                method: "GET",
                url: url,
                onload: function (resp) {
                    try {
                        resolve(JSON.parse(resp.responseText));
                        console.log(resp.responseText);
                    } catch {
                        resolve(null);
                        console.error("get failed: " + url);
                    }
                }
            });
        });
    }

    async function openPanel() {

        const panel = createPanel();
        panel.innerHTML = "Loading...";

        const results = [];

        const sources = [
            ["Likes", "app.bsky.feed.like:subject.uri"],
            ["Reposts", "app.bsky.feed.repost:subject.uri"],
            ["Replies", "app.bsky.feed.post:reply.parent.uri"],
            ["Quotes", "app.bsky.feed.post:embed.record.uri"]
        ];

        for (const s of sources) {

            const data = await fetchBacklinks(s[0], s[1]);

            results.push({
                name: s[0],
                data: data
            });
        }

        render(panel, results);
    }

    function render(panel, results) {

        panel.innerHTML = "";

        for (const section of results) {

            const title = document.createElement("h3");
            title.textContent = section.name;
            panel.appendChild(title);

            if (!section.data || !section.data.records) {
                console.error(section.name + "-> no data");

                panel.append("No data");
                continue;
            }

            section.data.records.forEach((r) => {
                console.log(section.name + " -> records: " + r);

                const uri = `at://${r.did}/${r.collection}/${r.rkey}`;

                const item = document.createElement("div");

                const link = document.createElement("a");
                link.href = `https://pdsls.dev/${uri}`;
                link.target = "_blank";
                link.textContent = uri;

                item.appendChild(link);

                panel.appendChild(item);
            });
        }
    }

    function injectButton() {

        // TODO 修改按钮位置
        const header = document.querySelector("main");

        if (!header) return;

        if (document.getElementById("bsky-backlink-btn")) return;

        const btn = createButton();
        btn.id = "bsky-backlink-btn";

        header.prepend(btn);
    }

    setInterval(injectButton, 2000);

})();