/**
 * 宇土市・熊本県主要自治体 ハザードマップ・河川ライブカメラガイド
 */
(() => {
  const CITIES = {
    uto: {
      name: "宇土市",
      center: [32.6881, 130.6594],
      zoom: 13,
      jmaCode: "4321100",
      cameraUrl: "https://www.city.uto.lg.jp/article/view/1016/1870.html",
      cameraLabel: "宇土市公式：河川ライブカメラ ↗",
      hazardUrl: "https://www.city.uto.lg.jp/article/view/1017/5569.html",
      hazardLabel: "宇土市公式：総合防災マップ ↗",
      relatedLinks: [
        { href: "uto-public-services.html", title: "宇土市 公的施設・市民サービス マップ ↗", desc: "市役所・支所・公民館・体育館など全39拠点の場所と開館状況。" },
        { href: "uto-support.html", title: "宇土市 暮らしの支援・補助金 総合ガイド ↗", desc: "住宅支援・給付金・減免など宇土市の公式支援制度を網羅。" },
        { href: "uto-housing.html", title: "宇土市 すまいの相談窓口・住まい再建 ↗", desc: "被災住家の応急修理や生活再建支援金の窓口案内。" },
        { href: "uto-waste.html", title: "宇土市 片付けごみ・災害ごみ仮置場ナビ ↗", desc: "ごみ品目別の持込先施設・仮置場マップ。" }
      ],
      areas: [
        { label: "宇土中心部", lat: 32.6881, lng: 130.6594, zoom: 14 },
        { label: "緑川・走潟", lat: 32.7120, lng: 130.6550, zoom: 14 },
        { label: "浜戸川・新開", lat: 32.6950, lng: 130.6400, zoom: 14 },
        { label: "花園・轟", lat: 32.6710, lng: 130.6860, zoom: 14 },
        { label: "網津・住吉", lat: 32.6905, lng: 130.5920, zoom: 14 },
        { label: "網田・赤瀬", lat: 32.6600, lng: 130.5570, zoom: 14 }
      ],
      rivers: [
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
            { label: "宇土市 総合防災マップ ↗", url: "https://www.city.uto.lg.jp/article/view/1017/5569.html" }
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
      ]
    },
    uki: {
      name: "宇城市",
      center: [32.6435, 130.6868],
      zoom: 12,
      jmaCode: "4321300",
      cameraUrl: "https://www.river.go.jp/",
      cameraLabel: "国交省：川の防災情報 ↗",
      hazardUrl: "https://www.city.uki.kumamoto.jp/",
      hazardLabel: "宇城市公式ホームページ ↗",
      relatedLinks: [
        { href: "uki-public-services.html", title: "宇城市 公的施設・市民サービス マップ ↗", desc: "市役所・支所・公民館など公的施設の場所と開館状況。" },
        { href: "uki-living-support.html", title: "宇城市 暮らしの支援・補助金 総合ガイド ↗", desc: "宇城市の暮らしの支援・補助金制度を網羅。" },
        { href: "uki-support.html", title: "宇城市 被災者支援ガイド ↗", desc: "り災証明・住まい・生活再建の支援情報。" }
      ],
      areas: [
        { label: "松橋中心部", lat: 32.6510, lng: 130.6860, zoom: 14 },
        { label: "小川地区", lat: 32.6070, lng: 130.7060, zoom: 14 },
        { label: "不知火地区", lat: 32.6460, lng: 130.6420, zoom: 14 },
        { label: "豊野地区", lat: 32.6410, lng: 130.7510, zoom: 14 },
        { label: "三角地区", lat: 32.6160, lng: 130.4710, zoom: 13 }
      ],
      rivers: [
        {
          name: "大野川・砂川（松橋・小川周辺）",
          river: "二級河川 大野川・砂川水系",
          type: "water",
          typeLabel: "水位・浸水警戒",
          lat: 32.6330,
          lng: 130.6920,
          description: "宇城市松橋町〜小川町を流れる大野川・砂川周辺の浸水想定と水位情報です。",
          links: [
            { label: "国交省 川の防災情報 ↗", url: "https://www.river.go.jp/" },
            { label: "気象庁 宇城市の警報・注意報 ↗", url: "https://www.jma.go.jp/bosai/warning/#area_type=class20s&area_code=4321300" }
          ]
        },
        {
          name: "不知火・三角沿岸部（高潮・土砂警戒）",
          river: "不知火海・三角沿岸",
          type: "water",
          typeLabel: "高潮・土砂警戒",
          lat: 32.6250,
          lng: 130.5300,
          description: "不知火町・三角町の沿岸部における高潮浸水想定および急傾斜地警戒情報です。",
          links: [
            { label: "気象庁 キキクル（宇城市） ↗", url: "https://www.jma.go.jp/bosai/risk/#zoom:11/lat:32.643/lon:130.686/colordepth:normal/elements:inund" }
          ]
        }
      ]
    },
    yatsushiro: {
      name: "八代市",
      center: [32.5076, 130.6019],
      zoom: 12,
      jmaCode: "4320200",
      cameraUrl: "https://www.qsr.mlit.go.jp/yatusiro/",
      cameraLabel: "八代河川国道事務所（球磨川等） ↗",
      hazardUrl: "https://www.city.yatsushiro.lg.jp/",
      hazardLabel: "八代市公式ホームページ ↗",
      relatedLinks: [
        { href: "yatsushiro-public-services.html", title: "八代市 公的施設・市民サービス マップ ↗", desc: "市役所・支所・公民館など公的施設の場所と開館状況。" },
        { href: "yatsushiro-living-support.html", title: "八代市 暮らしの支援・補助金 総合ガイド ↗", desc: "八代市の暮らしの支援・補助金制度を網羅。" },
        { href: "yatsushiro-support.html", title: "八代市 被災者応援ガイド ↗", desc: "住まい・生活再建・貸付などの支援情報。" }
      ],
      areas: [
        { label: "八代中心部", lat: 32.5076, lng: 130.6019, zoom: 14 },
        { label: "球磨川・萩原", lat: 32.4950, lng: 130.6100, zoom: 14 },
        { label: "鏡・千丁", lat: 32.5720, lng: 130.6300, zoom: 13 },
        { label: "日奈久地区", lat: 32.4380, lng: 130.5850, zoom: 14 },
        { label: "坂本・東陽", lat: 32.4380, lng: 130.6650, zoom: 13 }
      ],
      rivers: [
        {
          name: "球磨川・前川（八代平野・河口周辺）",
          river: "一級河川 球磨川水系",
          type: "camera",
          typeLabel: "ライブカメラ・水位",
          lat: 32.4955,
          lng: 130.5980,
          description: "八代市街地を流れる球磨川・前川の水位観測情報およびライブカメラへの案内です。",
          links: [
            { label: "八代河川国道事務所 ↗", url: "https://www.qsr.mlit.go.jp/yatusiro/" },
            { label: "国交省 川の防災情報 ↗", url: "https://www.river.go.jp/" }
          ]
        },
        {
          name: "氷川・鏡川（八代北部）",
          river: "二級河川 氷川水系",
          type: "water",
          typeLabel: "水位・浸水警戒",
          lat: 32.5780,
          lng: 130.6420,
          description: "八代市鏡町・氷川町境付近の河川水位と浸水想定区域情報です。",
          links: [
            { label: "気象庁 八代市の警報・注意報 ↗", url: "https://www.jma.go.jp/bosai/warning/#area_type=class20s&area_code=4320200" }
          ]
        }
      ]
    },
    hikawa: {
      name: "氷川町",
      center: [32.5831, 130.6714],
      zoom: 13,
      jmaCode: "4346800",
      cameraUrl: "https://www.river.go.jp/",
      cameraLabel: "国交省：川の防災情報 ↗",
      hazardUrl: "https://www.town.hikawa.kumamoto.jp/",
      hazardLabel: "氷川町公式ホームページ ↗",
      relatedLinks: [
        { href: "hikawa-public-services.html", title: "氷川町 公的施設・市民サービス マップ ↗", desc: "町役場・公民館など公的施設の場所と開館状況。" },
        { href: "hikawa-living-support.html", title: "氷川町 暮らしの支援・補助金 総合ガイド ↗", desc: "氷川町の暮らしの支援・補助金制度を網羅。" },
        { href: "hikawa-support.html", title: "氷川町 被災者支援ガイド ↗", desc: "減免・解体・生活再建の支援情報。" }
      ],
      areas: [
        { label: "氷川町役場・宮原", lat: 32.5831, lng: 130.6714, zoom: 14 },
        { label: "竜北地区", lat: 32.5890, lng: 130.6520, zoom: 14 },
        { label: "大野・氷川沿い", lat: 32.5750, lng: 130.6800, zoom: 14 }
      ],
      rivers: [
        {
          name: "氷川（宮原・竜北周辺）",
          river: "二級河川 氷川",
          type: "water",
          typeLabel: "水位・浸水警戒",
          lat: 32.5820,
          lng: 130.6680,
          description: "氷川町中心部（宮原・竜北）を流れる氷川の浸水想定区域と気象警報です。",
          links: [
            { label: "国交省 川の防災情報 ↗", url: "https://www.river.go.jp/" },
            { label: "気象庁 氷川町の警報・注意報 ↗", url: "https://www.jma.go.jp/bosai/warning/#area_type=class20s&area_code=4346800" }
          ]
        }
      ]
    },
    kumamoto: {
      name: "熊本市",
      center: [32.8031, 130.7079],
      zoom: 12,
      jmaCode: "4310000",
      cameraUrl: "https://www.qsr.mlit.go.jp/kumamoto/",
      cameraLabel: "熊本河川国道事務所（白川・緑川） ↗",
      hazardUrl: "https://www.city.kumamoto.jp/",
      hazardLabel: "熊本市公式ホームページ ↗",
      relatedLinks: [
        { href: "kumamoto-living-support.html", title: "熊本市 暮らしの支援・補助金 総合ガイド ↗", desc: "熊本市の暮らしの支援・補助金制度を網羅。" },
        { href: "kumamoto-support.html", title: "熊本市 被災者支援制度ガイド ↗", desc: "り災証明・住まい・生活再建の支援情報。" },
        { href: "kumamoto-demolition.html", title: "熊本市 公費解体ガイド ↗", desc: "熊本市の公費解体・自費解体手続き案内。" }
      ],
      areas: [
        { label: "熊本市中心部（白川）", lat: 32.8031, lng: 130.7079, zoom: 13 },
        { label: "南区（緑川・加勢川）", lat: 32.7350, lng: 130.6850, zoom: 13 },
        { label: "西区（坪井川・白川河口）", lat: 32.7850, lng: 130.6400, zoom: 13 },
        { label: "東区（健軍・江津湖）", lat: 32.7750, lng: 130.7450, zoom: 13 }
      ],
      rivers: [
        {
          name: "白川（代継橋・明午橋周辺）",
          river: "一級河川 白川水系",
          type: "camera",
          typeLabel: "ライブカメラ・水位",
          lat: 32.7960,
          lng: 130.7070,
          description: "熊本市中心部を流れる白川の水位およびライブカメラ映像を確認できます。",
          links: [
            { label: "熊本河川国道事務所（白川・緑川） ↗", url: "https://www.qsr.mlit.go.jp/kumamoto/" },
            { label: "国交省 川の防災情報 ↗", url: "https://www.river.go.jp/" }
          ]
        },
        {
          name: "緑川・加勢川（熊本市南区）",
          river: "一級河川 緑川水系",
          type: "camera",
          typeLabel: "ライブカメラ・水位",
          lat: 32.7280,
          lng: 130.6780,
          description: "熊本市南区（川尻・富合・天明周辺）を流れる緑川・加勢川のライブカメラ・水位情報です。",
          links: [
            { label: "熊本河川国道事務所（白川・緑川） ↗", url: "https://www.qsr.mlit.go.jp/kumamoto/" },
            { label: "気象庁 熊本市の警報・注意報 ↗", url: "https://www.jma.go.jp/bosai/warning/#area_type=class20s&area_code=4310000" }
          ]
        }
      ]
    }
  };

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

  let map = null;
  let markersLayer = null;

  function selectCity(cityKey) {
    const city = CITIES[cityKey] || CITIES.uto;

    // 0. パンくず・見出し・宇土市専用PDFセクション更新
    const bc = document.getElementById("breadcrumbCityLink");
    if (bc) {
      bc.href = `municipalities.html?name=${encodeURIComponent(city.name)}`;
      bc.textContent = city.name;
    }
    const mapCityName = document.getElementById("mapCityName");
    if (mapCityName) mapCityName.textContent = city.name;
    const riversCityName = document.getElementById("riversCityName");
    if (riversCityName) riversCityName.textContent = city.name;
    const relatedCityName = document.getElementById("relatedCityName");
    if (relatedCityName) relatedCityName.textContent = city.name;

    const utoMapSec = document.getElementById("utoOfficialMapSection");
    if (utoMapSec) {
      utoMapSec.style.display = cityKey === "uto" ? "" : "none";
    }

    const officialLinksGrid = document.getElementById("officialLinksGrid");
    if (officialLinksGrid) {
      officialLinksGrid.innerHTML = `
        <a href="${city.hazardUrl}" target="_blank" rel="noopener" class="nav-link-card">
          <b>${city.hazardLabel}</b>
          <span>${city.name}の公式防災・ハザードマップ関連情報ページへ移動します。</span>
        </a>
        <a href="shelters.html" class="nav-link-card">
          <b>熊本県内の避難所開設状況マップ ↗</b>
          <span>県内の開設中避難所や混雑・受け入れ状況を地図で確認できます。</span>
        </a>
      `;
    }

    const relatedNavGrid = document.getElementById("relatedNavGrid");
    if (relatedNavGrid && city.relatedLinks) {
      relatedNavGrid.innerHTML = city.relatedLinks.map((item) => `
        <a href="${item.href}" class="nav-link-card">
          <b>${item.title}</b>
          <span>${item.desc}</span>
        </a>
      `).join("");
    }

    // 1. クイックリンク更新
    const jmaWarning = document.getElementById("jmaWarningLink");
    const jmaKikikuru = document.getElementById("jmaKikikuruLink");
    const cityCam = document.getElementById("cityCameraLink");
    const cityHaz = document.getElementById("cityHazardLink");

    if (jmaWarning) {
      jmaWarning.href = `https://www.jma.go.jp/bosai/warning/#area_type=class20s&area_code=${city.jmaCode}`;
      jmaWarning.textContent = `気象庁：${city.name}の警報・注意報 ↗`;
    }
    if (jmaKikikuru) {
      jmaKikikuru.href = `https://www.jma.go.jp/bosai/risk/#zoom:11/lat:${city.center[0]}/lon:${city.center[1]}/colordepth:normal/elements:inund`;
    }
    if (cityCam) {
      cityCam.href = city.cameraUrl;
      cityCam.textContent = city.cameraLabel;
    }
    if (cityHaz) {
      cityHaz.href = city.hazardUrl;
      cityHaz.textContent = city.hazardLabel;
    }

    // 2. 地区ジャンプボタン更新
    const jumpsEl = document.getElementById("hazardAreaJumps");
    if (jumpsEl) {
      jumpsEl.innerHTML = `<span>地区へ移動：</span>` + city.areas.map((a) =>
        `<button type="button" class="hazard-jump-btn" data-lat="${a.lat}" data-lng="${a.lng}" data-zoom="${a.zoom}">${a.label}</button>`
      ).join("");
      jumpsEl.querySelectorAll(".hazard-jump-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (map) {
            map.setView([parseFloat(btn.dataset.lat), parseFloat(btn.dataset.lng)], parseInt(btn.dataset.zoom, 10));
          }
        });
      });
    }

    // 3. 地図移動 & マーカー更新
    if (map && markersLayer) {
      map.setView(city.center, city.zoom);
      markersLayer.clearLayers();
      city.rivers.forEach((spot) => {
        const markerColor = spot.type === "camera" ? "#1d4ed8" : "#0e7490";
        const marker = L.circleMarker([spot.lat, spot.lng], {
          radius: 9,
          fillColor: markerColor,
          color: "#ffffff",
          weight: 2,
          opacity: 1,
          fillOpacity: 0.9
        }).addTo(markersLayer);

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

    // 4. 河川カード一覧更新
    const grid = document.getElementById("riverCardsGrid");
    if (grid) {
      grid.innerHTML = city.rivers.map((spot) => {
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
  }

  function initMap() {
    const mapEl = document.getElementById("hazardMap");
    if (!mapEl || typeof L === "undefined") return;

    map = L.map("hazardMap", {
      center: CITIES.uto.center,
      zoom: CITIES.uto.zoom,
      maxZoom: 17,
      minZoom: 10
    });

    L.tileLayer("https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png", {
      attribution: '<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener">地理院タイル</a>',
      maxZoom: 18
    }).addTo(map);

    markersLayer = L.layerGroup().addTo(map);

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

  function initCityTabs() {
    document.querySelectorAll("#hazardCityTabs .city-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#hazardCityTabs .city-tab").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        selectCity(btn.dataset.city);
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initMap();
    initPdfTabs();
    initCityTabs();
    selectCity("uto");
  });
})();
