# GLOW HAUS — 韓國美妝選品與門市探索

GLOW HAUS 前端電商展示網站，提供商品瀏覽與搜尋、分類篩選、熱門排行榜、收藏與購物袋管理、台北門市即時庫存查詢與快速結帳流程。

## 技術棧

- **框架**：React 19 + TypeScript
- **建置工具**：Vite 8（`base: './'`，相容本機與 GitHub Pages 子路徑部署）
- **樣式**：Tailwind CSS v4（`@tailwindcss/vite`）
- **CI/CD**：GitHub Actions → GitHub Pages

## 專案結構

```text
peggy/
├── .github/
│   └── workflows/
│       └── deploy.yml      # GitHub Pages 自動建置與部署流程
├── design/                 # 設計參考檔與提示詞
├── public/
│   ├── icons/
│   │   ├── apple-touch-icon.png  # iOS 主畫面圖示 (180x180)
│   │   ├── icon-192.png          # PWA 圖示 (192x192)
│   │   └── icon-512.png          # PWA / 社群分享圖示 (512x512)
│   ├── images/                   # 本機化商品與門市地圖圖片
│   ├── favicon.svg               # 瀏覽器分頁向量圖示
│   ├── manifest.webmanifest      # PWA 資訊清單
│   └── sw.js                     # Service Worker（支援離線瀏覽與快取）
├── src/
│   ├── components/
│   │   ├── HomeDiscovery.tsx   # 首頁探索、搜尋、排行榜、門市地圖
│   │   ├── CheckoutView.tsx    # 結帳確認頁
│   │   └── SafeImage.tsx       # 圖片載入失敗備援元件
│   ├── data/
│   │   └── catalog.ts          # 商品目錄、排行榜與門市資料
│   ├── App.tsx                 # 主應用程式與 localStorage 狀態管理
│   ├── index.css               # Tailwind v4 主題變數與全域樣式
│   └── main.tsx                # React 進入點
├── .env.example            # 環境變數範本（實際 .env 不會上傳）
├── .gitignore              # Git 忽略清單
├── index.html              # HTML 入口
├── package.json            # 套件設定與 NPM 指令
├── tsconfig.json           # TypeScript 設定
└── vite.config.ts          # Vite 建置設定
```

---

## 本機開發與啟動

### 環境需求

- **Node.js**：`>= 22.12.0`（Vite 8 需求為 `^20.19.0 || >=22.12.0`）
- **npm**：隨 Node.js 內建

### 1. 安裝套件

```bash
npm install
```

### 2. 啟動開發伺服器

```bash
npm run dev
```

啟動後預設網址為 `http://localhost:3000/`。

### 3. 可用指令說明（`package.json`）

| 指令 | 說明 |
| :--- | :--- |
| `npm run dev` | 啟動 Vite 開發伺服器（Port `3000`） |
| `npm run build` | 建置正式版靜態檔案到 `dist/` |
| `npm run preview` | 本機預覽 `dist/` 建置結果（Port `4173`） |
| `npm run typecheck` | 執行 TypeScript 型別檢查（`tsc --noEmit`） |
| `npm run lint` | 同 `typecheck`，執行型別檢查 |
| `npm run clean` | 跨平台刪除 `dist/` 輸出目錄（支援 Windows / macOS / Linux） |

---

## GitHub Actions 自動部署（GitHub Pages）

本專案已建立 [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml)，會在以下情況自動執行：

- 每次 `git push` 到 `main` 分支
- 於 GitHub Actions 頁面手動觸發（`workflow_dispatch`）

### 首次啟用步驟

1. 前往你的 GitHub 儲存庫：
   `https://github.com/penny20041130-st126/peggy`
2. 點選 **Settings** → 左側選單 **Pages**
3. 在 **Build and deployment → Source** 下拉選單選擇 **GitHub Actions**
4. 將本次變更（含 `package.json`、`package-lock.json`、`vite.config.ts`、`.gitignore`、`.github/workflows/deploy.yml`、`README.md`）推送至 `main`：

   ```bash
   git add .
   git commit -m "chore: configure npm, GitHub Pages workflow, gitignore and README"
   git push origin main
   ```

5. 到儲存庫的 **Actions** 分頁觀察部署狀態。綠燈完成後，網站即可透過以下網址瀏覽：
   `https://penny20041130-st126.github.io/peggy/`

### Workflow 流程說明

1. **build job**（`ubuntu-latest` / Node 22）：
   - 檢出程式碼（`actions/checkout@v4`）
   - 設定 Node.js 22 並啟用 npm 快取（`actions/setup-node@v4`）
   - 嚴格依 lockfile 安裝套件（`npm ci`）
   - 執行型別檢查（`npm run typecheck`）
   - 建置正式檔案（`npm run build`）
   - 上傳 `dist/` 為 Pages artifact（`actions/upload-pages-artifact@v3`）
2. **deploy job**：
   - 使用 `actions/deploy-pages@v4` 將 artifact 部署至 `github-pages` 環境

> `vite.config.ts` 已設定 `base: './'`，讓打包後的 JS / CSS 採用相對路徑，確保在 GitHub Pages 子路徑（`/peggy/`）與本機預覽都能正確載入。

---

## `.gitignore` 設計說明

[`.gitignore`](./.gitignore) 已涵蓋以下分類，避免將不必要的檔案或機密資訊提交至 Git：

- **套件相依**：`node_modules/`、`.pnp*`、`.yarn/*`
- **建置產物**：`dist/`、`dist-ssr/`、`build/`、`out/`、`.vite/`、`*.tsbuildinfo`、`server.js`
- **測試報告**：`coverage/`、`.nyc_output/`
- **環境變數與金鑰**：`.env`、`.env.*`（保留 `.env.example`）、`*.pem`、`*.key`、`*.crt`、`*.cert`、`*.p12`、`*.pfx`、`secrets/`
- **日誌與暫存**：`logs/`、`*.log`、`npm-debug.log*`、`.cache/`、`tmp/`、`*.tmp`、`*.bak`
- **系統與編輯器檔**：`.DS_Store`、`Thumbs.db`、`Desktop.ini`、`.vscode/*`（保留 `extensions.json`）、`.idea/`

---

## 常見問題（Windows）

### PowerShell 執行 `npm` 顯示「因為這個系統上已停用指令碼執行」

若出現 `PSSecurityException` / `UnauthorizedAccess`，在 PowerShell 執行一次以下指令即可開放目前使用者執行本機指令碼：

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

設定完成後重新輸入 `npm -v` 確認正常顯示版本號即可。

---

## 操作紀錄

- **套件與設定整理**
  - 更新 `package.json`：調整專案名稱為 `glow-haus`、版號為 `1.0.0`，新增 `typecheck` 與跨平台 `clean` 指令；移除專案程式碼未使用的模板套件（`@google/genai`、`express`、`dotenv`、`lucide-react`、`autoprefixer`、`esbuild`、`tsx`、`@types/express`），精簡安裝體積與 CI 時間。
  - 更新 `vite.config.ts`：加入 `base: './'` 支援 GitHub Pages 子路徑部署、移除 `optimizeDeps.include` 中的未使用套件 `lucide-react`，並將 `__dirname` 改為 `import.meta.dirname` 以消除 Vite 8 警告。
  - 執行 `npm install` 產生 `package-lock.json`（共新增 43 個套件，0 vulnerabilities）。
- **自動化部署**
  - 新增 `.github/workflows/deploy.yml`：設定 push 至 `main` 或手動觸發時，自動執行 `npm ci` → `npm run typecheck` → `npm run build` → 部署至 GitHub Pages。
- **版本控制與安全防護**
  - 擴充 `.gitignore`：補齊建置輸出、快取暫存、環境變數、金鑰憑證、作業系統檔與編輯器設定忽略規則。
- **建置與啟動驗證**
  - 通過 `npm run typecheck`（`tsc --noEmit` 無錯誤）。
  - 通過 `npm run build`（產出 `dist/index.html`、`dist/assets/*.css`、`dist/assets/*.js`，皆使用 `./assets/...` 相對路徑且無警告）。
  - 驗證 `npm run dev` 可正常啟動並於 `http://127.0.0.1:3000/` 回傳 `GLOW HAUS` 頁面。
- **Favicon、PWA 與圖片／版面優化**
  - 新增 `public/favicon.svg`、`public/icons/`（`180x180`、`192x192`、`512x512` `GH` 品牌圖示）、`public/manifest.webmanifest` 與 `public/sw.js`（僅在 production build 註冊），支援手機「加入主畫面」以獨立 App 模式開啟。
  - 補齊 `index.html` 的 `viewport-fit=cover`、`theme-color`、`apple-touch-icon`、`og:image` 與 `twitter:image` 社群分享縮圖。
  - 偵測到原外部 `lh3.googleusercontent.com` 商品與地圖圖片皆回傳 `403 Forbidden`，已改為重新生成並壓縮最佳化（50–116 KB）後存至 `public/images/`，全數改用 `./images/...` 本機相對路徑。
  - 優化 `SafeImage.tsx`（新增 `loading` / `decoding` 與 `src` 變更重置錯誤狀態）、首頁 Hero 圖設為 `loading="eager"`、頂部與底部固定列加入 iOS Safe Area（`env(safe-area-inset-*)`）、防止窄螢幕橫向溢位（`overflow-x: clip`）、微調小螢幕頂部門市標籤與地圖標記間距。
