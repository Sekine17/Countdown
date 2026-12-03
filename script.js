(function () {
    var $ = function (i) {
        return document.getElementById(i)
    };
    var KEY = "countdown-v2";
    var COLORS = [
        ["Digital", "var(--fg)"],
        ["Digital-Blue", "#38bdf8"],
        ["Digital-Red", "#ef4444"],
        ["Digital-Amber", "#f59e0b"],
        ["Digital-Orange", "#fb923c"]
    ];
    var cfg = {
        days: true,
        sec: true,
        lbl: true,
        tpl: 0,
        theme: "dark",
        name: "",
        target: 0,
        ev: "newyear"
    };

    function pad(n, l) {
        return String(n).padStart(l || 2, "0")
    }

    function save() {
        try {
            localStorage.setItem(KEY, JSON.stringify(cfg))
        } catch (e) {}
    }
    try {
        var s = localStorage.getItem(KEY);
        if (s) Object.assign(cfg, JSON.parse(s))
    } catch (e) {}

    function nextDate(m, d) {
        var n = new Date(),
            y = n.getFullYear(),
            t = new Date(y, m, d);
        if (t <= n) t = new Date(y + 1, m, d);
        return t
    }
    var EV = {
        newyear: {
            n: "Yeni il",
            t: function () {
                return nextDate(0, 1)
            }
        },
        novruz: {
            n: "Novruz bayramı",
            t: function () {
                return nextDate(2, 20)
            }
        },
        indep: {
            n: "Müstəqillik Günü",
            t: function () {
                return nextDate(9, 18)
            }
        },
        h1: {
            n: "1 saat sonra",
            t: function () {
                return new Date(Date.now() + 3600e3)
            }
        },
        custom: {
            n: "Fərdi hadisə"
        }
    };
    Object.keys(EV).forEach(function (k) {
        var o = document.createElement("option");
        o.value = k;
        o.textContent = EV[k].n;
        $("ev").appendChild(o)
    });

    /* 7 seqment */
    var SEG = {
        a: ["h", 10, 50, 5],
        g: ["h", 10, 50, 50],
        d: ["h", 10, 50, 95],
        f: ["v", 5, 10, 45],
        b: ["v", 55, 10, 45],
        e: ["v", 5, 55, 90],
        c: ["v", 55, 55, 90]
    };
    var MAP = ["abcdef", "bc", "abdeg", "abcdg", "bcfg", "acdfg", "acdefg", "abc", "abcdefg", "abcdfg"];

    function pts(s) {
        var t = 4.5;
        if (s[0] == "h") {
            var x1 = s[1],
                x2 = s[2],
                y = s[3];
            return x1 + "," + y + " " + (x1 + t) + "," + (y - t) + " " + (x2 - t) + "," + (y - t) + " " + x2 + "," + y + " " + (x2 - t) + "," + (y + t) + " " + (x1 + t) + "," + (y + t)
        }
        var x = s[1],
            y1 = s[2],
            y2 = s[3];
        return x + "," + y1 + " " + (x + t) + "," + (y1 + t) + " " + (x + t) + "," + (y2 - t) + " " + x + "," + y2 + " " + (x - t) + "," + (y2 - t) + " " + (x - t) + "," + (y1 + t);
    }

    function mkDigit() {
        var ns = "http://www.w3.org/2000/svg",
            svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", "0 0 60 100");
        svg.setAttribute("class", "dg");
        svg._p = {};
        for (var k in SEG) {
            var p = document.createElementNS(ns, "polygon");
            p.setAttribute("points", pts(SEG[k]));
            svg.appendChild(p);
            svg._p[k] = p
        }
        return svg;
    }

    function setDigit(svg, ch) {
        if (svg._v === ch) return;
        svg._v = ch;
        var on = MAP[+ch];
        for (var k in svg._p) svg._p[k].classList.toggle("on", on.indexOf(k) > -1);
    }

    function mkColon() {
        var ns = "http://www.w3.org/2000/svg",
            svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", "0 0 20 100");
        svg.setAttribute("class", "cl");
        [33, 67].forEach(function (y) {
            var c = document.createElementNS(ns, "circle");
            c.setAttribute("cx", 10);
            c.setAttribute("cy", y);
            c.setAttribute("r", 5.5);
            svg.appendChild(c)
        });
        return svg;
    }

    var groups = [],
        structKey = "";

    function build(dayLen) {
        var key = [cfg.days, cfg.sec, cfg.lbl, dayLen].join();
        if (key === structKey) return;
        structKey = key;
        var row = $("row");
        row.innerHTML = "";
        groups = [];
        var defs = [];
        if (cfg.days) defs.push(["d", dayLen, "Gün"]);
        defs.push(["h", 2, "Saat"], ["m", 2, "Dəqiqə"]);
        if (cfg.sec) defs.push(["s", 2, "Saniyə"]);
        defs.forEach(function (d, i) {
            if (i) row.appendChild(mkColon());
            var g = document.createElement("div");
            g.className = "grp";
            var w = document.createElement("div");
            w.className = "digits";
            var ds = [];
            for (var j = 0; j < d[1]; j++) {
                var x = mkDigit();
                w.appendChild(x);
                ds.push(x)
            }
            g.appendChild(w);
            if (cfg.lbl) {
                var l = document.createElement("div");
                l.className = "lbl";
                l.textContent = d[2];
                g.appendChild(l)
            }
            row.appendChild(g);
            groups.push({
                k: d[0],
                ds: ds
            });
        });
    }

    function tick() {
        var diff = Math.max(0, cfg.target - Date.now()),
            sec = Math.floor(diff / 1000);
        var v = {
            d: Math.floor(sec / 86400),
            h: Math.floor(sec % 86400 / 3600),
            m: Math.floor(sec % 3600 / 60),
            s: sec % 60
        };
        var dl = Math.max(2, String(v.d).length);
        if (!cfg.days) {
            v.h += v.d * 24;
        }
        var hl = cfg.days ? 2 : Math.max(2, String(v.h).length);
        build(dl);
        // saat qrupunun uzunluğu gün gizli olanda dəyişə bilər
        groups.forEach(function (g) {
            var str = pad(v[g.k], g.k === "d" ? dl : (g.k === "h" ? hl : 2));
            while (g.ds.length < str.length) {
                var x = mkDigit();
                g.ds[0].parentNode.appendChild(x);
                g.ds.push(x)
            }
            for (var i = 0; i < g.ds.length; i++) setDigit(g.ds[i], str[i]);
        });
        document.body.classList.toggle("finished", diff === 0);
        document.title = (diff ? "⏳ " : "🎉 ") + (cfg.name || "Geri sayım");
    }

    function applyMeta() {
        $("title").textContent = cfg.name || "Geri sayım";
        $("target").textContent = new Date(cfg.target).toLocaleString("az-AZ", {
            dateStyle: "full",
            timeStyle: "short"
        });
        $("ev").value = cfg.ev;
    }

    function toLocal(d) {
        return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes())
    }

    function pickEvent(k) {
        cfg.ev = k;
        if (k === "custom") {
            setPanel(true);
            $("name").focus();
        } else {
            cfg.name = EV[k].n;
            cfg.target = EV[k].t().getTime();
            $("name").value = cfg.name;
            $("date").value = toLocal(new Date(cfg.target))
        }
        save();
        applyMeta();
        tick();
    }

    function applyUI() {
        document.documentElement.setAttribute("data-theme", cfg.theme);
        document.documentElement.style.setProperty("--seg", COLORS[cfg.tpl][1]);
        $("swDays").classList.toggle("on", cfg.days);
        $("swSec").classList.toggle("on", cfg.sec);
        $("swLbl").classList.toggle("on", cfg.lbl);
        Array.prototype.forEach.call($("tpls").children, function (b, i) {
            b.classList.toggle("sel", i === cfg.tpl)
        });
    }

    COLORS.forEach(function (c, i) {
        var b = document.createElement("button");
        b.className = "tpl";
        b.innerHTML = '<span class="p" style="color:' + (i ? c[1] : "#fff") + '">00:00:00</span>' + c[0];
        b.onclick = function () {
            cfg.tpl = i;
            save();
            applyUI()
        };
        $("tpls").appendChild(b);
    });
    [
        ["swDays", "days"],
        ["swSec", "sec"],
        ["swLbl", "lbl"]
    ].forEach(function (p) {
        $(p[0]).onclick = function () {
            cfg[p[1]] = !cfg[p[1]];
            save();
            applyUI();
            tick()
        };
    });
    $("ev").onchange = function () {
        pickEvent(this.value)
    };
    $("start").onclick = function () {
        var v = $("date").value;
        if (!v) {
            $("date").focus();
            return
        }
        var d = new Date(v);
        if (isNaN(d)) return;
        cfg.name = $("name").value.trim() || "Fərdi hadisə";
        cfg.target = d.getTime();
        cfg.ev = "custom";
        save();
        applyMeta();
        tick();
    };

    function setPanel(o) {
        $("panel").classList.toggle("open", o);
        document.body.classList.toggle("panel-open", o)
    }
    $("gear").onclick = function () {
        setPanel(!$("panel").classList.contains("open"))
    };
    $("close").onclick = function () {
        setPanel(false)
    };
    $("back").onclick = function () {
        setPanel(false)
    };
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") setPanel(false)
    });
    $("theme").onclick = function () {
        cfg.theme = cfg.theme === "dark" ? "light" : "dark";
        save();
        applyUI()
    };
    $("full").onclick = function () {
        try {
            document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
        } catch (e) {}
    };

    if (!cfg.target || (cfg.ev !== "custom" && EV[cfg.ev] && EV[cfg.ev].t)) {
        var k = EV[cfg.ev] && EV[cfg.ev].t ? cfg.ev : "newyear";
        cfg.ev = k;
        cfg.name = EV[k].n;
        cfg.target = EV[k].t().getTime();
    }
    $("name").value = cfg.name;
    $("date").value = toLocal(new Date(cfg.target));
    setPanel(innerWidth > 900);
    applyUI();
    applyMeta();
    tick();
    setInterval(tick, 250);
})();