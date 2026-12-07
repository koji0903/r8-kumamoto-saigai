/**
 * 宇土市 ハザードマップ・河川ライブカメラ・冠水警戒ガイド
 */
(() => {
  const RIVER_SPOTS = [
    {
      name: "緑川（平木・走潟周辺）",
      river: "一級河川 緑川水系",
      type: "camera",
      typeLabel: "ライブカメラ・水位",
      lat: 32.7075,
      lng: 130.6515,
      description: "宇土市北部の走潟町・緑川河口付近を流れる緑川本川の状況を確認できます。",
      links: [
        { label: "熊本河川国道事務所（緑川ライブカメラ） ↗", url: "https://www.qsr.mlit.go.jp/kumamoto/" },
        { label: "国交省 川の防災情報（水位・カメラ） ↗", url: "https://www.river.go.jp/" }
      ]
    },
    {
      name: "浜戸川（次郎兵衛橋・浜戸川樋管）",
      river: "緑川水系 浜戸川",
      type: "camera",
      typeLabel: "ライブカメラ・水位",
      lat: 32.6950,
      lng: 130.6400,
      description: "宇土市新開町・馬之瀬町付近を通る浜戸川の水位やライブカメラ映像を確認できます。",
      links: [
        { label: "熊本河川国道事務所（緑川ライブカメラ） ↗", url: "https://www.qsr.mlit.go.jp/kumamoto/" },
        { label: "国交省 川の防災情報（水位・カメラ） ↗", url: "https://www.river.go.jp/" }
      ]
    },
    {
      name: "網津川・潤川・船場川（宇土市内河川）",
      river: "宇土市内 二級河川・準用河川",
      type: "water",
      typeLabel: "市内河川カメラ・水位",
      lat: 32.6905,
      lng: 130.5920,
      description: "網津川、潤川、網田川、飯塚川、船場川など宇土市内の各河川の監視カメラ・水位情報への案内です。",
      links: [
        { label: "宇土市公式 河川ライブカメラ ↗", url: "https://www.city.uto.lg.jp/article/view/1016/1870.html" },
        { label: "宇土市 総合防災マップ ↗", url: "https://www.city.uto.lg.jp/article/view/1017/5569.html" },
        { label: "気象庁 キキクル（洪水・浸水） ↗", url: "https://www.jma.go.jp/bosai/risk/#zoom:12/lat:32.688/lon:130.659/colordepth:normal/elements:inund" }
      ]
    },
    {
      name: "網田川（網田・赤瀬周辺）",
      river: "二級河川 網田川",
      type: "water",
      typeLabel: "水位・浸水警戒",
      lat: 32.6600,
      lng: 130.5570,
      description: "宇土市西部（網田地区）を流れる網田川周辺の洪水・土砂災害警戒情報です。",
      links: [
        { label: "宇土市公式 河川ライブカメラ ↗", url: "https://www.city.uto.lg.jp/article/view/1016/1870.html" },
        { label: "気象庁 宇土市の警報・注意報 ↗", url: "https://www.jma.go.jp/bosai/warning/#area_type=class20s&area_code=4321100" }
      ]
    }
  ];

  const HAZARD_TILES = {
    flood: {
      url: "https://disaportaldata.gsi.go.jp/raster/01_flood_l2_shinsuishin_data/{z}/{x}/{y}.png",
      attribution: "国土地理院 重ねるハザードマップ（洪水浸水想定区域）"
    },
    landslide: {
      url: "https://disaportaldata.gsi.go.jp/raster/05_dosekiryukeikaikuiki/{z}/{x}/{y}.png",
      attribution: "国土地理院 重ねるハザードマップ（土砂災害警戒区域）"
    },
    hightide: {
      url: "https://disaportaldata.gsi.go.jp/raster/03_hightide_l2_shinsuishin_data/{z}/{x}/{y}.png",
      attribution: "国土地理院 重ねるハザードマップ（高潮浸水想定区域）"
    },
    tsunami: {
      url: "https://disaportaldata.gsi.go.jp/raster/04_tsunami_newlegend_data/{z}/{x}/{y}.png",
      attribution: "国土地理院 重ねるハザードマップ（津波浸水想定）"
    }
  };

  function initMap() {
    const mapEl = document.getElementById("hazardMap");
    if (!mapEl || typeof L === "undefined") return;

    const map = L.map("hazardMap", {
      center: [32.6881, 130.6594],
      zoom: 13,
      maxZoom: 17,
      minZoom: 10
    });

    L.tileLayer("https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png", {
      attribution: '<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener">地理院タイル</a>',
      maxZoom: 18
    }).addTo(map);

    let currentHazardLayer = null;

    function setHazardLayer(key) {
      if (currentHazardLayer) {
        map.removeLayer(currentHazardLayer);
        currentHazardLayer = null;
      }
      const spec = HAZARD_TILES[key];
      if (spec) {
        currentHazardLayer = L.tileLayer(spec.url, {
          opacity: 0.72,
          maxNativeZoom: 17,
          maxZoom: 18,
          attribution: spec.attribution
        }).addTo(map);
      }
    }

    setHazardLayer("flood");

    document.querySelectorAll(".hazard-layer-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".hazard-layer-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        setHazardLayer(btn.dataset.layer);
      });
    });

    document.querySelectorAll(".hazard-jump-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lat = parseFloat(btn.dataset.lat);
        const lng = parseFloat(btn.dataset.lng);
        const zoom = parseInt(btn.dataset.zoom || "14", 10);
        if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
          map.setView([lat, lng], zoom);
        }
      });
    });

    RIVER_SPOTS.forEach((spot) => {
      const markerColor = spot.type === "camera" ? "#1d4ed8" : "#0e7490";
      const marker = L.circleMarker([spot.lat, spot.lng], {
        radius: 9,
        fillColor: markerColor,
        color: "#ffffff",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.9
      }).addTo(map);

      const linksHtml = spot.links
        .map((l) => `<div style="margin-top:4px;"><a href="${l.url}" target="_blank" rel="noopener">${l.label}</a></div>`)
        .join("");

      marker.bindPopup(
        `<div style="min-width:200px;">
          <div style="font-size:12px;color:#475569;font-weight:700;">${spot.river}</div>
          <div style="font-size:14px;font-weight:700;margin:2px 0 6px;">${spot.name}</div>
          <div style="font-size:12px;line-height:1.5;">${spot.description}</div>
          ${linksHtml}
        </div>`
      );
    });
  }

  function renderRiverCards() {
    const grid = document.getElementById("riverCardsGrid");
    if (!grid) return;

    grid.innerHTML = RIVER_SPOTS.map((spot) => {
      const actions = spot.links
        .map((l) => `<a class="river-link-btn" href="${l.url}" target="_blank" rel="noopener">${l.label}</a>`)
        .join("");
      return `
        <article class="river-card">
          <div class="river-card-header">
            <span style="font-size:0.82rem;font-weight:700;color:#475569;">${spot.river}</span>
            <span class="river-badge ${spot.type}">${spot.typeLabel}</span>
          </div>
          <h3>${spot.name}</h3>
          <p>${spot.description}</p>
          <div class="river-card-actions">${actions}</div>
        </article>
      `;
    }).join("");
  }

  function initPdfTabs() {
    const img = document.getElementById("officialMapImg");
    const imgLink = document.getElementById("officialMapImgLink");
    const directLink = document.getElementById("officialPdfDirectLink");
    if (!img) return;

    document.querySelectorAll(".pdf-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".pdf-tab-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        const imgUrl = btn.dataset.img;
        const pdfUrl = btn.dataset.pdf;
        if (imgUrl) {
          img.src = imgUrl;
          img.alt = `宇土市公式 ${btn.textContent.trim()}`;
          if (imgLink) imgLink.href = imgUrl;
        }
        if (pdfUrl && directLink) {
          directLink.href = pdfUrl;
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initMap();
    renderRiverCards();
    initPdfTabs();
  });
})();
