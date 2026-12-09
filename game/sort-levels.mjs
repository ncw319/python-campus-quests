// Each row is one complete Python line; order contains zero-based row indices.
export const SORT = {
  '01': {
    title: '迎新路線牌',
    mission: '讀入模擬組別代號及目的地，先顯示「組別前往目的地」，再顯示「請跟隨路線牌」。不用輸入真實姓名。',
    hint: '先讀入兩段文字，再把變量接成路線訊息。',
    prefix: '',
    rows: [
      'print(message)',
      'destination = input("模擬目的地：")',
      'print("請跟隨路線牌")',
      'group = input("模擬組別代號：")',
      'message = group + "前往" + destination'
    ],
    order: [3, 1, 4, 0, 2],
    cases: [
      { label: '甲組路線', detail: '模擬組別：甲組；目的地：禮堂', inputs: ['甲組', '禮堂'], expected: ['甲組前往禮堂', '請跟隨路線牌'] },
      { label: '乙組路線', detail: '模擬組別：乙組；目的地：操場', inputs: ['乙組', '操場'], expected: ['乙組前往操場', '請跟隨路線牌'] },
      { label: '丙組路線', detail: '模擬組別：丙組；目的地：音樂室', inputs: ['丙組', '音樂室'], expected: ['丙組前往音樂室', '請跟隨路線牌'] }
    ]
  },
  '02': {
    title: '小賣部找續',
    mission: '模擬用 50 元購買每包 7 元的餅乾。讀入數量，先顯示貨款，再顯示找續；測試數量均為 0 至 7。',
    hint: '數量先轉成整數；算好貨款後才從 50 元扣除。',
    prefix: '',
    rows: [
      'change = 50 - total',
      'quantity = int(quantity)',
      'print("找續：", change)',
      'quantity = input("餅乾包數：")',
      'print("貨款：", total)',
      'total = 7 * quantity'
    ],
    order: [3, 1, 5, 0, 4, 2],
    cases: [
      { label: '買四包', detail: '付款：50 元；每包：7 元；數量：4', inputs: ['4'], expected: ['貨款： 28', '找續： 22'] },
      { label: '買七包', detail: '付款：50 元；每包：7 元；數量：7', inputs: ['7'], expected: ['貨款： 49', '找續： 1'] },
      { label: '沒有購買', detail: '付款：50 元；數量：0，退回全部款項', inputs: ['0'], expected: ['貨款： 0', '找續： 50'] }
    ]
  },
  '03': {
    title: '圖書館分類標籤',
    mission: '取新書書名的第一個字，加入分類標籤列表末尾。先顯示新增標籤，再顯示加入後的標籤數量；書名均非空。',
    hint: '先 append，再用 len(列表) - 1 讀取最後一項。',
    prefix: '',
    rows: [
      'labels.append(tag)',
      'print("標籤數量：", len(labels))',
      'book = {{@book}}',
      'print("新增標籤：", labels[len(labels) - 1])',
      'tag = book[0]',
      'labels = {{@labels}}'
    ],
    order: [2, 5, 4, 0, 3, 1],
    cases: [
      { label: '加入歷史類', detail: '新書：歷史探險；原有標籤：藝、體', data: { book: '歷史探險', labels: ['藝', '體'] }, expected: ['新增標籤： 歷', '標籤數量： 3'] },
      { label: '建立首個標籤', detail: '新書：海洋世界；原有列表為空', data: { book: '海洋世界', labels: [] }, expected: ['新增標籤： 海', '標籤數量： 1'] },
      { label: '加入天文類', detail: '新書：天文入門；原有標籤：歷、海、藝', data: { book: '天文入門', labels: ['歷', '海', '藝'] }, expected: ['新增標籤： 天', '標籤數量： 4'] }
    ]
  },
  '04': {
    title: '獎勵站換領安排',
    mission: '按模擬印章數顯示換領安排：12 個起換領文件夾，6 個起換領書籤，其餘顯示「繼續集章」。只顯示一種安排。',
    hint: '先檢查較高門檻，elif 才處理下一級。',
    prefix: 'stamps = {{@stamps}}',
    rows: [
      '    print("換領書籤")',
      'else:',
      'if stamps >= 12:',
      '    print("繼續集章")',
      '    print("換領文件夾")',
      'elif stamps >= 6:'
    ],
    order: [2, 4, 5, 0, 1, 3],
    cases: [
      { label: '文件夾門檻', detail: '模擬印章：12 個', data: { stamps: 12 }, expected: ['換領文件夾'] },
      { label: '書籤門檻', detail: '模擬印章：6 個', data: { stamps: 6 }, expected: ['換領書籤'] },
      { label: '尚未足夠', detail: '模擬印章：5 個', data: { stamps: 5 }, expected: ['繼續集章'] }
    ]
  },
  '05': {
    title: '文具室備貨標籤',
    mission: '按文具清單建立備貨標籤列表，每項加上「 已備妥」並立即顯示。全部處理後顯示備妥數量；空清單只顯示數量 0。',
    hint: 'range(len(items)) 產生各項索引；加入標籤後才讀取它。',
    prefix: 'items = {{@items}}',
    rows: [
      '    print(labels[number])',
      'print("備妥數量：", len(labels))',
      'for number in range(len(items)):',
      'labels = []',
      '    labels.append(items[number] + " 已備妥")'
    ],
    order: [3, 2, 4, 0, 1],
    cases: [
      { label: '三種用品', detail: '文具清單：筆芯、釘書機、膠紙', data: { items: ['筆芯', '釘書機', '膠紙'] }, expected: ['筆芯 已備妥', '釘書機 已備妥', '膠紙 已備妥', '備妥數量： 3'] },
      { label: '一種用品', detail: '文具清單：白板筆', data: { items: ['白板筆'] }, expected: ['白板筆 已備妥', '備妥數量： 1'] },
      { label: '今天毋須備貨', detail: '文具清單為空', data: { items: [] }, expected: ['備妥數量： 0'] }
    ]
  },
  '06': {
    title: '課室桌面整理',
    mission: '模擬逐張整理桌面。每輪先顯示待整理張數，再減一；張數減至 0 後顯示「桌面已清空」。',
    hint: '每輪減一，待整理張數才會達到停止條件。',
    prefix: '',
    rows: [
      '    remaining = remaining - 1',
      'print("桌面已清空")',
      'remaining = {{@desks}}',
      '    print("待整理：", remaining)',
      'while remaining > 0:'
    ],
    order: [2, 4, 3, 0, 1],
    cases: [
      { label: '四張桌面', detail: '模擬待整理：4 張', data: { desks: 4 }, expected: ['待整理： 4', '待整理： 3', '待整理： 2', '待整理： 1', '桌面已清空'] },
      { label: '最後一張', detail: '模擬待整理：1 張', data: { desks: 1 }, expected: ['待整理： 1', '桌面已清空'] },
      { label: '已整理好', detail: '模擬待整理：0 張，不進入迴圈', data: { desks: 0 }, expected: ['桌面已清空'] }
    ]
  },
  '07': {
    title: '活動站回收統計',
    mission: '統計各日模擬回收樽數，在同一行依次顯示總數、每日平均及達到 10 樽的日數。列表均非空，每日樽數都要計入總數。',
    hint: '總數每輪都更新；達標日數只在條件成立時加一。',
    prefix: 'bottles = {{@bottles}}\ncount = 0',
    rows: [
      '        count = count + 1',
      'print("總數：", total, "每日平均：", total / len(bottles), "達標日數：", count)',
      'for value in bottles:',
      '    if value >= 10:',
      'total = 0',
      '    total = total + value'
    ],
    order: [4, 2, 5, 3, 0, 1],
    cases: [
      { label: '部分日子達標', detail: '模擬回收樽數：9、15、12；每天 10 樽起達標', data: { bottles: [9, 15, 12] }, expected: ['總數： 36 每日平均： 12.0 達標日數： 2'] },
      { label: '剛好達標', detail: '模擬回收樽數：10、10', data: { bottles: [10, 10] }, expected: ['總數： 20 每日平均： 10.0 達標日數： 2'] },
      { label: '沒有達標日', detail: '模擬回收樽數：0、3、6', data: { bottles: [0, 3, 6] }, expected: ['總數： 9 每日平均： 3.0 達標日數： 0'] }
    ]
  },
  '08': {
    title: '氣象站降溫記錄',
    mission: '從非空的模擬溫度列表找出最低值，先顯示最低溫，再顯示首筆溫度減最低溫所得的最大降幅。資料並非校內實測。',
    hint: '最低記錄先用第一項；完成全部比較後才計算降幅。',
    prefix: '',
    rows: [
      '    if value < lowest:',
      'print("最大降幅：", temps[0] - lowest)',
      'lowest = temps[0]',
      '        lowest = value',
      'temps = {{@temps}}',
      'print("最低溫：", lowest)',
      'for value in temps:'
    ],
    order: [4, 2, 6, 0, 3, 5, 1],
    cases: [
      { label: '正數降溫', detail: '模擬溫度：18、13、16；首筆：18', data: { temps: [18, 13, 16] }, expected: ['最低溫： 13', '最大降幅： 5'] },
      { label: '零下繼續降溫', detail: '模擬溫度：-3、-9、-5；首筆：-3', data: { temps: [-3, -9, -5] }, expected: ['最低溫： -9', '最大降幅： 6'] },
      { label: '首筆已是最低', detail: '模擬溫度：4、7、4；沒有低於首筆的記錄', data: { temps: [4, 7, 4] }, expected: ['最低溫： 4', '最大降幅： 0'] }
    ]
  },
  '09': {
    title: '小賣部文件夾訂單',
    mission: '讀入模擬文件夾數量。正數按每個 6 元另加每張訂單 2 元包裝費，顯示需付款金額；0 或負數顯示「不建立訂單」。',
    hint: '先轉成整數，再判斷；包裝費每張有效訂單只加一次。',
    prefix: '',
    rows: [
      '    print("不建立訂單")',
      'quantity = int(quantity)',
      '    total = quantity * 6 + 2',
      'else:',
      'quantity = input("文件夾數量：")',
      '    print("需付款：", total)',
      'if quantity > 0:'
    ],
    order: [4, 1, 6, 2, 5, 3, 0],
    cases: [
      { label: '有效訂單', detail: '數量：5；每個：6 元；訂單包裝費：2 元', inputs: ['5'], expected: ['需付款： 32'] },
      { label: '零數量', detail: '數量：0，不建立訂單也不收包裝費', inputs: ['0'], expected: ['不建立訂單'] },
      { label: '負數數量', detail: '數量：-1，不建立訂單', inputs: ['-1'], expected: ['不建立訂單'] }
    ]
  },
  '10': {
    title: '課室補印頁碼除錯',
    mission: '由指定頁碼逐頁檢查至第 6 頁，只顯示第 4 頁起的補印頁碼。最後顯示「檢查完畢」；起始超過 6 時不用補印。',
    hint: '每輪都要更新頁碼，包括未達補印門檻的一輪。',
    prefix: '',
    rows: [
      '    page = page + 1',
      '        print("補印頁：", page)',
      'print("檢查完畢")',
      'while page <= 6:',
      'page = {{@start}}',
      '    if page >= 4:'
    ],
    order: [4, 3, 5, 1, 0, 2],
    cases: [
      { label: '門檻前開始', detail: '起始：3；第 3 頁只檢查，補印第 4 至 6 頁', data: { start: 3 }, expected: ['補印頁： 4', '補印頁： 5', '補印頁： 6', '檢查完畢'] },
      { label: '剛好最後一頁', detail: '起始：6；仍須補印第 6 頁', data: { start: 6 }, expected: ['補印頁： 6', '檢查完畢'] },
      { label: '超過最後一頁', detail: '起始：7；不進入迴圈', data: { start: 7 }, expected: ['檢查完畢'] }
    ]
  }
};
