# 設備

每台機器選一個真實參考機型，用來決定[平面圖](7-floor-plan.md)與機器人動作的尺寸。目的是確認放不放得下，不是採購清單；供應商的整套機台可能使用不同機型。

## 尺寸

| 工作 | 參考機型 | 寬 × 深 × 高 | 來源 |
|---|---|---|---|
| 移動杯子（機械手臂） | 達明 TM5-900 | 臂展 900 mm，可舉 4 公斤，重 22.6 公斤 | [規格表](https://Kingbarcode.com/specsheet/TM5_Datasheet.pdf) |
| 落杯 | Componenti Vending 674，上方四支杯管，每支 60 個 | 192 × 220 × 102 mm。杯管 250 × 250 × 600 mm，為我們的估計 | [規格表](http://compo.it/wp-content/uploads/2020/12/212-4de4f7d050125.pdf)、[四管咖啡亭](https://www.expoccino.com/product/new-generation-robotic-cafe-xbot-cafe/) |
| 冰塊 | Hoshizaki DCM-115L-P（按鈕版），附腳踏開關 | 350 × 585 × 815 mm | [原廠](https://www.hoshizaki.co.jp/p/dcm/dcm-115l-p.html)、[台灣的推桿版](https://www.ocantech.com.tw/goods.php?id=2383) |
| 咖啡與冰或熱牛奶 | Franke A600 FM EC，雙豆槽 | 340 × 600 × 750 mm | [規格表](https://www.franke.com/content/dam/franke/us/en/coffee-systems/documents/spec-sheets/A600%20Spec%20Sheet.pdf) |
| 牛奶冰箱，位於咖啡機下方 | Franke SU12 EC，12 公升 | 340 × 475 × 540 mm | [型錄](https://cdn.shopify.com/s/files/1/0054/4551/7376/files/FRANKE_A600_Brochure_EN-590.0000.099_07-2018_low.pdf) |
| 有龍頭的紅茶冰箱 | Kegco ICHK-15-SS，一桶 19 公升 | 378 × 600 × 866 mm | [零售商](https://www.beveragefactory.com/coffee/iced-coffee-kegerators/kegco-ichk-15-ss-commercial-outdoor-dispenser.html)，僅透過搜尋結果閱讀 |
| 封口 | 益芳 ET-95SN，可封紙杯 | 340 × 360 × 610 mm | [原廠](https://www.yifunggroup.com/en/product/Automatic-Cup-Sealing-Machine-ET-95SN.html) |
| 煮茶 | 偉志 GE-300，每批 10.5 公升 | 260 × 560 × 850 mm | [原廠](http://www.great-idea.com.tw/index.php/ge300.html) |
| 加糖 | Omcan DI-CN-0099，10 公升 | 251 × 251 × 419 mm | [規格表](https://www.webstaurantstore.com/documents/specsheets/91544645_spec_sheet.pdf) |
| 備用牛奶，位於備品架下方 | 禾聯 HRE-0513，45 公升 | 472 × 450 × 492 mm | [零售商](https://24h.pchome.com.tw/store/DPAC6F)，僅透過搜尋結果閱讀 |

**尚未選定機型：** 機器人的夾爪、取餐櫃與點餐螢幕。模擬中的外形是我們自己畫的。

果糖機放在製冰機的底座內，請見[菜單與點餐](10-menu-and-ordering.md)。機器人的控制箱（13.5 公斤）也需要位置，暫定放在取餐櫃下方。

## 電力、進水與排水

| 機器 | 電力 | 進水 | 排水 |
|---|---|---|---|
| 咖啡機 | 220 V，最高 5.0 kW，30 A | 需要 | 需要 |
| 牛奶冰箱 | 110 V，約 0.2 kW | 不需要 | 不需要 |
| 煮茶機 | 220 V，4 kW | 需要 | 未標示 |
| 封口機 | 110 V，0.4 kW | 不需要 | 不需要 |
| 製冰機 | 100 V，0.35 kW | 需要，每天 100 到 120 公升 | 需要 |
| 紅茶冰箱 | 約 0.14 kW，參考同系列機型 | 不需要 | 滴水盤 |
| 落杯器 | 24 V | 不需要 | 不需要 |
| 果糖機 | 110 V，0.15 kW | 不需要 | 不需要 |
| 備用牛奶冰箱 | 110 V，約 0.1 kW，我們的估計 | 不需要 | 不需要 |
| 機械手臂 | 100 到 240 V，耗電未公布 | 不需要 | 不需要 |

**加總後最高約 10.3 kW**，還不含機器人、冷氣、燈光與螢幕。

## 為什麼選這些機器

- **小型製冰機不夠用。** Hoshizaki 較小的 DCM-60KE 在 32°C 時每天製冰 38 公斤，儲冰 1.9 公斤。每天 200 杯、每杯 150 克冰時，約有 2.5 小時沒冰可用。DCM-115L 在 30°C 時每天約製冰 95 公斤，儲冰 5 公斤，200 杯時不會用完，300 杯也跟得上。若約三分之一的咖啡是熱的，420 杯也夠。
- **兩種飲料共用同一個牛奶來源。** 做奶茶時，手臂在前往紅茶途中先到咖啡機加冰牛奶。我們測試過這條路線：沒有碰撞，從加冰到倒茶約 5 秒的移動時間。
- **我們的杯子對某些落杯器太高。** 一款賣給咖啡機器人的落杯器[最高只收 120 mm](https://newmatic.com/product/bt-cup-l90-newmatic-cup-dispenser/)，我們的杯子是 134 mm。

## 仍待解決

| 卡關 | 為什麼重要 | 在哪裡解決 |
|---|---|---|
| **製冰機、果糖機與紅茶龍頭不是為機器人設計的** | 它們是給人手操作的。我們選了可用開關啟動的製冰機，但還不確定台灣能否訂購。咖啡機與落杯器可以控制，封口機會自己啟動。 | 請見下方「能接收機器人的指令嗎？」 |
| **把杯子交給封口機** | 手臂從側面夾住杯子。許多封口機用杯環固定，可能會擋到夾爪。 | [供應商需求說明](15-supplier-brief.md) |
| **牛奶過夜** | Franke 手冊要求不要把牛奶留在機器裡，但打烊時店裡沒有人。 | [店面營運](11-running-the-shop.md)，詢問 Franke |
| **牛奶冰箱佔滿整個櫃子** | 它和上方的咖啡機一樣寬。Franke 圖面顯示放在機器旁邊。 | 詢問 Franke 能否放在下方 |
| **冷卻紅茶** | 剛裝滿的茶桶對紅茶冰箱來說太熱，需要冷卻機，而台灣價格還沒找到。 | [店面營運](11-running-the-shop.md) |
| **製冰機標示為 100 V** | 台灣插座為 110 V。 | 詢問經銷商 |

## 目前找到的價格

這些是標價，不是報價。完整清單請見[費用](14-costs.md)。

| 機器 | 價格 |
|---|---|
| Hoshizaki 製冰機 | 推桿版 [NT$159,000](https://www.ocantech.com.tw/goods.php?id=2383)，我們選的版本尚未找到價格 |
| 益芳 ET-95SN 封口機 | [NT$18,300 到 27,600](https://xiang-xin.com/product/20240921-2-1/)，依版本而異 |
| 果糖機 | [NT$9,000](https://tw.bid.yahoo.com/item/101045950113/index.md)，近全新二手 |
| 機械手臂 | 約 NT$930,000，[美國參考價](https://robotomated.com/explore/manufacturing/techman-tm5-900) US$28,000 |
| 咖啡機 | 約 [NT$480,000](https://majestycoffee.com/products/franke-a600-fm-ec-superautomatic-coffee-machine)，美國價格 |
| 牛奶冰箱 | 約 NT$190,000，5 公升款的美國價格 |
| 紅茶冰箱 | [NT$45,600](https://www.homedepot.com/p/Kegco-Single-Tap-Kegerator-with-Coffee-Keg-Dispense-System-ICHK-15-SS/332385733)，美國價格 |
| 煮茶機 | [NT$85,500](https://biggo.com.tw/s/%E5%81%89%E5%BF%97%E7%89%8C) |
| 落杯器 | 尚未找到，類似機型約 NT$18,000 |

## 能接收機器人的指令嗎？

我們在 2026 年 12 月 28 日查閱了原廠手冊與規格表。**查不到資料的，一律當作「不能」。** 全部都還沒有實測。

| 機器 | 能接收指令？ | 查到什麼 | 怎麼做 |
|---|---|---|---|
| 機械手臂 | **能** | 有 [16 個輸入與 16 個輸出，24 V](https://Kingbarcode.com/specsheet/TM5_Datasheet.pdf)，可以開關其他機器 | 用它當控制器 |
| 咖啡機（含牛奶） | **能，但需要 Franke 開放權限** | [手冊第 78 頁](https://www.gaasbeek.nl/assets/files/franke-a600-gebruikershandleiding-en.pdf)說明可由其他公司的 App 選擇並啟動飲料。Franke 的[遠端連線需申請](https://www.franke.com/content/dam/franke/language-masters/en/coffee-systems/documents/terms-and-conditions/international/digital-services/franke_cs_data_information_notice_global_en_2026.pdf.coredownload.pdf)。有一家[機器人咖啡店廠商](https://vendinglab.tech/xbot-robotic-cafe/)使用這個機型 | 向 Franke 的[台灣代理商](https://cica.com.tw/franke-taiwan-since-1996/)申請權限，並詢問斷網時能否運作 |
| 落杯器 | **能，直接接線** | 它是單純的 [24 V 零件](http://compo.it/wp-content/uploads/2020/12/212-4de4f7d050125.pdf)，並以微動開關偵測落杯 | 接到手臂。轉動四支杯管需要另一顆馬達，尚未選定 |
| 製冰機 | **能，需附腳踏開關** | 我們選用[按鈕版](https://www.hoshizaki.co.jp/p/dcm/dcm-115l-p.html)，尺寸與推桿版相同，並可[在出廠時加裝腳踏開關](https://www.hoshizaki.co.jp/p/dcm/detail1.html) | 請經銷商連同開關一起訂購，再用機器人取代腳踏 |
| 果糖機 | **不能** | 有 16 個按鍵。[電路圖（第 12 頁）](https://omcan.com/instruction_manual/44645_fructosedispenser)畫了一個外部開關輸入，但手冊沒有說明 | 詢問該輸入的用途，或改用機器人能開關的小型泵浦 |
| 紅茶冰箱龍頭 | **不能** | 查不到資料，是手動龍頭 | 加裝[費用](14-costs.md)中已列的電動閥 |
| 封口機 | **不能，但會自己啟動** | [自動模式](https://www.freser.com/upload_doc/53082099c9b6c-2.pdf)感應到杯子就會封口。查不到「完成」訊號 | 放下杯子、等待，再用感測器確認 |
| 煮茶機 | **不能** | [產品頁](http://www.great-idea.com.tw/index.php/ge300.html)只列出觸控螢幕與 USB | 不用處理，由維護人員操作 |
| 取餐櫃與點餐螢幕 | **不能** | 尚未選定機型 | 只選機器人能控制的機型 |

- **腳踏開關的做法是我們的想法。** Hoshizaki 沒有提到機器人，而我們找到的台灣店家[只列出推桿版](https://www.xiangzheng.com.tw/product-1482.html)，我們選的版本能否訂購要問經銷商。**確認之前不要買推桿版：** 開關無法事後加裝。
- **三種冰量需要另外安排。** [同系列機型](https://hoshizaki.com.hk/wp-content/uploads/2025/04/DCM-120LS-HC_User-Manual.pdf)每按一次給一份設定好的量，範圍 20 到 990 g。設為 40 g 時，按兩次、四次或五次分別是 80、160 或 200 g。這可能超過我們預留的 4 秒。
- **製冰機的備案：** 使用推桿版，由手臂拿杯子去推。這需要新的手臂動作。
- **如果 Franke 不同意，** Thermoplan 的咖啡機有[專為機器人設計的連線](https://www.thermoplan.ch/en/products/digital-solutions/api-coffee-machines)，不需要雲端。但要重新檢查尺寸並重新規劃手臂動作。

## 我們有多確定

- **外觀尺寸** 來自原廠，紅茶冰箱除外。
- **杯子的位置** 在咖啡機、製冰機與落杯器上是依原廠圖面量測。紅茶龍頭與封口機托盤則是我們的猜測。
- **每杯冰量** 在[配方草稿](9-recipes.md)中是 150 克，冰黑咖啡是 200 克，熱咖啡不加冰。
- **出冰口位置** 是依推桿版量測。最後規劃手臂動作前，要再核對按鈕版的圖面。
- **咖啡機的杯子位置** 取自較小的 A400，兩者寬度與深度相同。
- **每日上限：** Franke 建議 A600 [每天最多 150 杯](https://www.franke.com/content/dam/franke/us/en/coffee-systems/documents/spec-sheets/A600%20Spec%20Sheet.pdf)。每天 200 位顧客時約要做 97 杯咖啡，另外還要替茶加牛奶。

尺寸記錄在 `simulations/robot-cell/source/machines.py`。修改後，依[機器人如何做一杯飲料](4-robot-cycle.md)的「重新執行」操作。
