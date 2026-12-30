# 龍井國際青年商會｜活動海報產生器

這是一個純靜態網站，用來動態產生類似月例活動海報的內容。第一頁可以編輯月份標題與活動列表，並即時預覽、下載 PNG 或列印。

## 為什麼先用 GitHub Pages

這個階段只需要放 HTML、CSS、JavaScript 和圖片，**GitHub Pages** 比較適合：

- 免費，公開儲存庫即可上線
- 不必另外申請主機或設定帳單
- 之後改海報內容或頁面，只要更新程式再推上去

Firebase Hosting 也做得到，但要建立 Firebase 專案、安裝 CLI。若之後需要報名表、會員登入或資料庫，再考慮 Firebase 會比較合適。

## 本機預覽

```bash
python3 -m http.server 8080
```

瀏覽器打開 [http://localhost:8080](http://localhost:8080)。

## 上傳到 GitHub Pages

1. Repository：[`snowmoun/longjingjci`](https://github.com/snowmoun/longjingjci)
2. 把這個資料夾的檔案推上去。
3. 打開 repository 的 **Settings → Pages**。
4. Source 選 **Deploy from a branch**，Branch 選 `main`，資料夾選 `/ (root)`。
5. 儲存後，網站會出現在 [https://snowmoun.github.io/longjingjci/](https://snowmoun.github.io/longjingjci/)。

## 使用方式

1. 輸入月份標題，或用下拉選單快速帶入。
2. 新增、排序或刪除活動。日期選好後，星期會自動帶入。
3. 右側海報會即時更新。
4. 按「下載 PNG」或「列印」。

範例內容為 2027 年一月份活動。活動較多、超出原本海報高度時，預覽與下載圖會自動加高。
