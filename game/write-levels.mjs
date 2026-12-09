// Editable Python exercises, graded by printed output across three data cases.
// Prefixes contain only fixed setup; solutions contain only the editable part.
export const WRITE = {
  '01': {
    title: '印製訪客證',
    mission: '迎新報到處要印製訪客證。用 input() 讀入虛構訪客代號，先顯示「訪客證：」接代號，再另起一行顯示「請到禮堂」。冒號後不要加空格；不用輸入真實姓名。',
    hint: '先用變量記住 input() 的文字，再用 + 接上標籤。請自行鍵入完整指令。',
    prefix: '',
    starter: '',
    solution: `code = input()
print("訪客證：" + code)
print("請到禮堂")`,
    cases: [
      { label: '星形代號', detail: '虛構訪客代號：星星甲', inputs: ['星星甲'], expected: ['訪客證：星星甲', '請到禮堂'] },
      { label: '英數代號', detail: '虛構訪客代號：V08', inputs: ['V08'], expected: ['訪客證：V08', '請到禮堂'] },
      { label: '長代號', detail: '虛構訪客代號：機械人乙號', inputs: ['機械人乙號'], expected: ['訪客證：機械人乙號', '請到禮堂'] }
    ]
  },
  '02': {
    title: '計算找續',
    mission: '小賣部每包書籤售 6 元，付款額為 50 元。讀入購買包數，用 int() 轉成整數，再計算付款額減去貨款。只顯示一行「找續：」及餘款，冒號後有一個半形空格。測試包數均為 1 至 8。',
    hint: '貨款是單價乘包數；input() 收到的文字要先轉成整數。',
    prefix: `price = 6
paid = 50`,
    starter: '',
    solution: `quantity = input()
quantity = int(quantity)
print("找續：", paid - price * quantity)`,
    cases: [
      { label: '買兩包', detail: '付款：50 元；每包：6 元；包數：2', inputs: ['2'], expected: ['找續： 38'] },
      { label: '買七包', detail: '付款：50 元；每包：6 元；包數：7', inputs: ['7'], expected: ['找續： 8'] },
      { label: '買一包', detail: '付款：50 元；每包：6 元；包數：1', inputs: ['1'], expected: ['找續： 44'] }
    ]
  },
  '03': {
    title: '登記新書',
    mission: '圖書館已提供書目列表 books 和新書名 new_book。把新書加入列表末尾，再依次顯示四行：新書名的首字、新書名的字數、列表最後一本書的名稱、加入後的書目數量。每行只顯示結果，不加標籤。',
    hint: '用 append() 加入新書。索引由 0 開始，最後一項的索引是列表長度減 1。',
    prefix: `books = {{@books}}
new_book = {{@new_book}}`,
    starter: '# 先把新書加入書目',
    solution: `books.append(new_book)
print(new_book[0])
print(len(new_book))
print(books[len(books) - 1])
print(len(books))`,
    cases: [
      { label: '兩本變三本', detail: '原書目：海洋、植物；新書：星空圖鑑', data: { books: ['海洋', '植物'], new_book: '星空圖鑑' }, expected: ['星', '4', '星空圖鑑', '3'] },
      { label: '空書架上新書', detail: '原書目：空列表；新書：紙船', data: { books: [], new_book: '紙船' }, expected: ['紙', '2', '紙船', '1'] },
      { label: '三本變四本', detail: '原書目：河流、岩石、昆蟲；新書：校園樹木手冊', data: { books: ['河流', '岩石', '昆蟲'], new_book: '校園樹木手冊' }, expected: ['校', '6', '校園樹木手冊', '4'] }
    ]
  },
  '04': {
    title: '換領集章獎勵',
    mission: '獎勵站已提供集章數 stamps。12 個或以上顯示「換領文件夾」；6 至 11 個顯示「換領貼紙」；少於 6 個顯示「繼續集章」。只顯示其中一行。請用 if／elif／else 分類，界線數值也要包括在內。',
    hint: '由最高門檻開始判斷。條件行末加冒號，分支內的指令縮排四格。',
    prefix: 'stamps = {{@stamps}}',
    starter: '# 按集章數選擇一項獎勵',
    solution: `if stamps >= 12:
    print("換領文件夾")
elif stamps >= 6:
    print("換領貼紙")
else:
    print("繼續集章")`,
    cases: [
      { label: '文件夾門檻', detail: '集章數：12', data: { stamps: 12 }, expected: ['換領文件夾'] },
      { label: '貼紙門檻', detail: '集章數：6', data: { stamps: 6 }, expected: ['換領貼紙'] },
      { label: '差一個章', detail: '集章數：5', data: { stamps: 5 }, expected: ['繼續集章'] }
    ]
  },
  '05': {
    title: '編排儲物格',
    mission: '文具室已提供物品列表 items。用 for 和 range() 依次顯示每項物品，格號由 1 開始。每行格式是「第 1 格： 膠紙」，各部分之間有一個半形空格。最後顯示「格數：」及列表長度，冒號後有一個半形空格。空列表只顯示格數。',
    hint: 'range(列表長度) 產生索引；顯示的格號比索引大 1。',
    prefix: 'items = {{@items}}',
    starter: '# 用索引讀出每格的物品',
    solution: `size = len(items)
for index in range(size):
    print("第", index + 1, "格：", items[index])
print("格數：", size)`,
    cases: [
      { label: '三個儲物格', detail: '物品：膠紙、釘書機、標籤紙', data: { items: ['膠紙', '釘書機', '標籤紙'] }, expected: ['第 1 格： 膠紙', '第 2 格： 釘書機', '第 3 格： 標籤紙', '格數： 3'] },
      { label: '只有一格', detail: '物品：白板筆', data: { items: ['白板筆'] }, expected: ['第 1 格： 白板筆', '格數： 1'] },
      { label: '未放物品', detail: '物品：空列表', data: { items: [] }, expected: ['格數： 0'] }
    ]
  },
  '06': {
    title: '課室倒數鐘',
    mission: '課室倒數鐘已提供剩餘分鐘 remaining，數值為非負整數。用 while 在數值大於 0 時顯示「尚餘：」及分鐘數，每輪減 1。冒號後有一個半形空格。不要顯示 0；離開迴圈後只顯示一次「可以收拾」。',
    hint: '每輪先顯示，再更新。起始已是 0 時，迴圈不應執行。',
    prefix: 'remaining = {{@remaining}}',
    starter: '# 倒數至 0 時停止',
    solution: `while remaining > 0:
    print("尚餘：", remaining)
    remaining = remaining - 1
print("可以收拾")`,
    cases: [
      { label: '三分鐘倒數', detail: '剩餘分鐘：3', data: { remaining: 3 }, expected: ['尚餘： 3', '尚餘： 2', '尚餘： 1', '可以收拾'] },
      { label: '最後一分鐘', detail: '剩餘分鐘：1', data: { remaining: 1 }, expected: ['尚餘： 1', '可以收拾'] },
      { label: '已到收拾時間', detail: '剩餘分鐘：0', data: { remaining: 0 }, expected: ['可以收拾'] }
    ]
  },
  '07': {
    title: '統計有效練習',
    mission: '活動統計站已提供每次練習的分鐘數 minutes。一次練習達 10 分鐘才計入有效紀錄。用迴圈累加有效紀錄的分鐘數，並點算有效次數。依次顯示「有效分鐘：」及總和、「有效次數：」及次數；兩行的冒號後各有一個半形空格。',
    hint: '兩個累計變量先設為 0。符合條件時，分鐘數加本輪數值，次數只加 1。',
    prefix: 'minutes = {{@minutes}}',
    starter: '# 只累計達到門檻的練習',
    solution: `total = 0
count = 0
for value in minutes:
    if value >= 10:
        total = total + value
        count = count + 1
print("有效分鐘：", total)
print("有效次數：", count)`,
    cases: [
      { label: '部分有效', detail: '每次分鐘數：8、10、14、3；門檻：10 分鐘', data: { minutes: [8, 10, 14, 3] }, expected: ['有效分鐘： 24', '有效次數： 2'] },
      { label: '全在門檻', detail: '每次分鐘數：10、10、10；門檻：10 分鐘', data: { minutes: [10, 10, 10] }, expected: ['有效分鐘： 30', '有效次數： 3'] },
      { label: '沒有有效紀錄', detail: '每次分鐘數：0、4、9；門檻：10 分鐘', data: { minutes: [0, 4, 9] }, expected: ['有效分鐘： 0', '有效次數： 0'] }
    ]
  },
  '08': {
    title: '計算模擬溫差',
    mission: '校園氣象站已提供非空模擬溫度列表 temps，並非校內實測。用第一項設定最低及最高初值，再用迴圈逐項比較。先顯示「範圍：」、最低值及最高值，再顯示「溫差：」及最高減最低的結果。每個輸出部分之間有一個半形空格。不要用 max() 或 min()。',
    hint: '最低及最高要各自比較和更新；溫差在整個迴圈完成後才計算。',
    prefix: 'temps = {{@temps}}',
    starter: '# 先用列表中的實際溫度設定兩個初值',
    solution: `lowest = temps[0]
highest = temps[0]
for value in temps:
    if value < lowest:
        lowest = value
    if value > highest:
        highest = value
print("範圍：", lowest, highest)
print("溫差：", highest - lowest)`,
    cases: [
      { label: '全為正數', detail: '模擬溫度：19、24、21、17', data: { temps: [19, 24, 21, 17] }, expected: ['範圍： 17 24', '溫差： 7'] },
      { label: '全為負數', detail: '模擬溫度：-4、-9、-2、-6', data: { temps: [-4, -9, -2, -6] }, expected: ['範圍： -9 -2', '溫差： 7'] },
      { label: '只有一項', detail: '模擬溫度：13；最高與最低相同', data: { temps: [13] }, expected: ['範圍： 13 13', '溫差： 0'] }
    ]
  },
  '09': {
    title: '書套結帳驗收',
    mission: '小賣部驗收書套結帳功能：每包 9 元，每次有效購買另收包裝費 2 元。讀入包數並轉成整數。正數包數依次顯示「貨款：」及貨款、「應付：」及連包裝費的總額，冒號後各有一個半形空格。包數為 0 或負數，只顯示「不接受此數量」，不收包裝費。輸入均為整數文字。',
    hint: '按輸入、轉換、判斷、計算、輸出的次序編寫；兩行金額只放在有效購買的分支內。',
    prefix: `price = 9
fee = 2`,
    starter: '# 先讀入包數，再判斷是否接受',
    solution: `quantity = input()
quantity = int(quantity)
if quantity > 0:
    total = price * quantity
    print("貨款：", total)
    print("應付：", total + fee)
else:
    print("不接受此數量")`,
    cases: [
      { label: '有效購買', detail: '每包：9 元；包裝費：2 元；包數：4', inputs: ['4'], expected: ['貨款： 36', '應付： 38'] },
      { label: '拒絕零包', detail: '包數：0；不收包裝費', inputs: ['0'], expected: ['不接受此數量'] },
      { label: '拒絕負數', detail: '包數：-3；不收包裝費', inputs: ['-3'], expected: ['不接受此數量'] }
    ]
  },
  '10': {
    title: '隔格檢查除錯',
    mission: '課室除錯站要由 start 座位開始，每次前進 2 格，檢查至 limit（包括界線）。每次顯示「檢查座位：」及座位編號，冒號後有一個半形空格。最後只顯示一次「檢查完畢」；起始高於界線時不檢查座位。草稿有兩處邏輯錯誤：可能漏掉界線座位，更新步幅也不符規則。請修正草稿，保留使用 start 和 limit。',
    hint: '追蹤每輪的座位編號；檢查停止界線及相鄰兩輪的差值。',
    prefix: `start = {{@start}}
limit = {{@limit}}`,
    starter: `seat = start
while seat < limit:
    print("檢查座位：", seat)
    seat = seat + 1
print("檢查完畢")`,
    solution: `seat = start
while seat <= limit:
    print("檢查座位：", seat)
    seat = seat + 2
print("檢查完畢")`,
    cases: [
      { label: '低於界線隔格前進', detail: '起始座位：2；界線：6；每次前進 2 格', data: { start: 2, limit: 6 }, expected: ['檢查座位： 2', '檢查座位： 4', '檢查座位： 6', '檢查完畢'] },
      { label: '起始等於界線', detail: '起始座位：6；界線：6；仍要檢查一次', data: { start: 6, limit: 6 }, expected: ['檢查座位： 6', '檢查完畢'] },
      { label: '起始高於界線', detail: '起始座位：7；界線：6；毋須檢查座位', data: { start: 7, limit: 6 }, expected: ['檢查完畢'] }
    ]
  }
};
