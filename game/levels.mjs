export const LEVELS = [
  {
    id: '01',
    name: '迎新報到處',
    topic: '顯示、輸入與變量',
    pages: '第 2–3 頁',
    tone: 'teal',
    icon: 'terminal',
    tag: 'input() · print()',
    story: '迎新報到螢幕未能記住訪客輸入的名字。請用虛構名字修好問候功能。',
    goal: '讀入名字，顯示個人問候及歡迎訊息。',
    hint: 'input() 交回輸入的文字；引號內的 name 只是文字。',
    success: '報到螢幕能按輸入的名字打招呼。',
    effect: '報到就緒',
    source: `# 模擬迎新報到，註解不會執行
name = {{read}}("名字：")
print("你好，" + {{who}})
print("歡迎上課")`,
    slots: [
      {
        id: 'read', label: '讀入文字', answer: 1,
        options: [
          { code: 'print', hint: 'print() 只顯示提示，不會讀入名字；回傳值不能接到問候文字後。' },
          { code: 'input', hint: 'input() 讀入文字，再由 = 存入 name。' },
          { code: 'str', hint: 'str() 只把提示轉成文字，不會等待訪客輸入。' }
        ]
      },
      {
        id: 'who', label: '使用名字變量', answer: 2,
        options: [
          { code: '"name"', hint: '有引號會顯示英文 name，不會讀取變量。' },
          { code: '"訪客"', hint: '每次都叫「訪客」，未有使用輸入的名字。' },
          { code: 'name', hint: '沒有引號的 name 會取出剛才儲存的名字。' }
        ]
      }
    ],
    cases: [
      { label: '虛構名字甲', detail: '名字：小禾（虛構）', inputs: ['小禾'], expected: ['你好，小禾', '歡迎上課'] },
      { label: '虛構名字乙', detail: '名字：阿朗（虛構）', inputs: ['阿朗'], expected: ['你好，阿朗', '歡迎上課'] },
      { label: '模擬訪客', detail: '名字：訪客甲（虛構）', inputs: ['訪客甲'], expected: ['你好，訪客甲', '歡迎上課'] }
    ]
  },
  {
    id: '02',
    name: '小賣部',
    topic: '數值、轉換與簡單運算',
    pages: '第 4–5 頁',
    tone: 'amber',
    icon: 'shop',
    tag: 'int() · *',
    story: '模擬小賣部每支鉛筆售 5 元，收銀螢幕算錯了總額。請修好文字轉數值及乘法。',
    goal: '按輸入數量，顯示單價乘數量的總額。',
    hint: '鍵入 3 得到的是文字 "3"；轉成整數後才計算。',
    success: '收銀螢幕能顯示正確的鉛筆總額。',
    effect: '收銀正常',
    source: `price = 5
quantity = input("鉛筆數量：")
quantity = {{convert}}(quantity)
total = price {{operator}} quantity
print("總額：", total)`,
    slots: [
      {
        id: 'convert', label: '轉成整數', answer: 0,
        options: [
          { code: 'int', hint: 'int() 把數字文字轉成可運算的整數。' },
          { code: 'str', hint: 'str() 仍保留文字；乘整數會重複文字，並非計算價錢。' },
          { code: 'len', hint: 'len() 計算文字的字數，例如 "12" 只有兩個字元。' }
        ]
      },
      {
        id: 'operator', label: '計算總額', answer: 2,
        options: [
          { code: '+', hint: '單價加數量並不是總額；每件都要支付單價。' },
          { code: '-', hint: '單價減數量不能計算購物總額。' },
          { code: '*', hint: '總額等於單價乘數量。' }
        ]
      }
    ],
    cases: [
      { label: '三支鉛筆', detail: '單價：5 元；數量：3', inputs: ['3'], expected: ['總額： 15'] },
      { label: '一支鉛筆', detail: '單價：5 元；數量：1', inputs: ['1'], expected: ['總額： 5'] },
      { label: '兩位數數量', detail: '單價：5 元；數量：12', inputs: ['12'], expected: ['總額： 60'] }
    ]
  },
  {
    id: '03',
    name: '圖書館',
    topic: '字串與一維列表',
    pages: '第 6–7 頁',
    tone: 'blue',
    icon: 'shelf',
    tag: '[0] · len()',
    story: '圖書館的模擬書架未能顯示書名首字、第一本書和書目數量。請修好索引與點算功能。',
    goal: '依次顯示書名首字、列表第一項及項目數量。',
    hint: '字串與列表的第一個位置都是 0；len() 回傳數量。',
    success: '書架螢幕能正確辨認第一項及書目數量。',
    effect: '書架就緒',
    source: `text = {{@text}}
items = {{@items}}
print(text[{{charIndex}}])
print(items[{{itemIndex}}])
print({{size}})`,
    slots: [
      {
        id: 'charIndex', label: '字串首字索引', answer: 1,
        options: [
          { code: '1', hint: '索引 1 是第二個字，不是第一個字。' },
          { code: '0', hint: '字串索引由 0 開始。' },
          { code: '2', hint: '索引 2 是第三個字，會跳過前兩個字。' }
        ]
      },
      {
        id: 'itemIndex', label: '列表第一項索引', answer: 0,
        options: [
          { code: '0', hint: 'items[0] 讀取列表第一項。' },
          { code: '1', hint: '索引 1 會取出第二本書。' },
          { code: '2', hint: '索引 2 會取出第三本書。' }
        ]
      },
      {
        id: 'size', label: '列表項目數量', answer: 2,
        options: [
          { code: 'len(text)', hint: '這是在數書名有多少個字，不是在數書目。' },
          { code: 'items[0]', hint: '這會顯示第一本書的名稱，不會顯示數量。' },
          { code: 'len(items)', hint: 'len(items) 回傳列表中的項目數量。' }
        ]
      }
    ],
    cases: [
      { label: '四本書', detail: '書名：科學誌；書架：科學誌、故事集、地圖冊、詩歌集', data: { text: '科學誌', items: ['科學誌', '故事集', '地圖冊', '詩歌集'] }, expected: ['科', '科學誌', '4'] },
      { label: '三本書', detail: '書名：故事集；書架：故事集、地圖冊、科學誌', data: { text: '故事集', items: ['故事集', '地圖冊', '科學誌'] }, expected: ['故', '故事集', '3'] },
      { label: '五本書', detail: '書名：地圖冊；書架：地圖冊、詩歌集、科學誌、故事集、圖畫集', data: { text: '地圖冊', items: ['地圖冊', '詩歌集', '科學誌', '故事集', '圖畫集'] }, expected: ['地', '地圖冊', '5'] }
    ]
  },
  {
    id: '04',
    name: '獎勵站',
    topic: '比較與選擇',
    pages: '第 8–9 頁',
    tone: 'violet',
    icon: 'award',
    tag: 'if · elif · else',
    story: '獎勵站用模擬分數試行三種訊息，卻把界線分數分錯類。請修好由高至低的判斷。',
    goal: '80 分起顯示優異，50 分起顯示合格，其餘顯示再加強。',
    hint: '「起」包括界線本身；第一個成立的分支會執行。',
    success: '獎勵站能按兩條界線顯示適當訊息。',
    effect: '判斷正常',
    source: `score = {{@score}}
if score {{high}} 80:
    print("優異")
{{middle}}
    print("合格")
else:
    print("再加強")`,
    slots: [
      {
        id: 'high', label: '優異界線', answer: 2,
        options: [
          { code: '>', hint: '大於 80 不包括 80，界線分數會漏入下一分支。' },
          { code: '<=', hint: '小於或等於 80 會把低分也判作優異。' },
          { code: '>=', hint: '大於或等於 80 包括界線分數。' }
        ]
      },
      {
        id: 'middle', label: '下一個條件分支', answer: 1,
        options: [
          { code: 'elif score > 50:', hint: '少了等於，剛好 50 分會顯示再加強。' },
          { code: 'elif score >= 50:', hint: '未達優異時，再檢查是否達到 50 分。' },
          { code: 'elif score < 50:', hint: '方向反了：低於 50 分反而顯示合格。' }
        ]
      }
    ],
    cases: [
      { label: '優異界線', detail: '模擬分數：80', data: { score: 80 }, expected: ['優異'] },
      { label: '合格界線', detail: '模擬分數：50', data: { score: 50 }, expected: ['合格'] },
      { label: '低於合格', detail: '模擬分數：49', data: { score: 49 }, expected: ['再加強'] }
    ]
  },
  {
    id: '05',
    name: '文具室',
    topic: 'For 迴圈',
    pages: '第 10–11 頁',
    tone: 'coral',
    icon: 'box',
    tag: 'for · in · range()',
    story: '文具室的模擬點算表漏了物品，核對輪次也不準確。請先逐項顯示，再按指定次數顯示核對編號。',
    goal: '依次顯示全部物品，再由 0 顯示指定次數的核對編號。',
    hint: 'item 每輪會自動換成下一項；range(n) 不包括 n。',
    success: '文具室能逐項點算，並完成指定輪次的核對。',
    effect: '點算正常',
    source: `items = {{@items}}
rounds = {{@rounds}}
for item in {{collection}}:
    print({{itemText}})
for number in {{numbers}}:
    print("核對", number)
print("完成")`,
    slots: [
      {
        id: 'collection', label: '逐項讀取列表', answer: 0,
        options: [
          { code: 'items', hint: 'in items 會依次把列表的項目交給 item。' },
          { code: '["待補"]', hint: '這是另一個只有「待補」的列表，沒有讀取文具清單。' },
          { code: '[]', label: '[]（空列表）', hint: '空列表沒有項目，這個迴圈不會顯示任何文具。' }
        ]
      },
      {
        id: 'itemText', label: '顯示本輪項目', answer: 2,
        options: [
          { code: 'items[0]', hint: '每輪都取第一項，後面的文具不會顯示。' },
          { code: '"item"', hint: '引號內是固定英文文字，不是本輪的項目。' },
          { code: 'item', hint: 'item 儲存本輪讀到的文具。' }
        ]
      },
      {
        id: 'numbers', label: '指定重複次數', answer: 1,
        options: [
          { code: 'range(rounds + 1)', hint: '多加 1 會多做一輪；range() 本身已由 0 開始。' },
          { code: 'range(rounds)', hint: '產生 0 至 rounds - 1，共 rounds 輪。' },
          { code: 'range(rounds - 1)', hint: '先減 1 會少做一輪。' }
        ]
      }
    ],
    cases: [
      { label: '三輪核對', detail: '清單：鉛筆、間尺、膠擦；核對：3 輪', data: { items: ['鉛筆', '間尺', '膠擦'], rounds: 3 }, expected: ['鉛筆', '間尺', '膠擦', '核對 0', '核對 1', '核對 2', '完成'] },
      { label: '兩輪核對', detail: '清單：練習簿、膠水；核對：2 輪', data: { items: ['練習簿', '膠水'], rounds: 2 }, expected: ['練習簿', '膠水', '核對 0', '核對 1', '完成'] },
      { label: '一輪核對', detail: '清單：顏色筆、畫紙、剪刀；核對：1 輪', data: { items: ['顏色筆', '畫紙', '剪刀'], rounds: 1 }, expected: ['顏色筆', '畫紙', '剪刀', '核對 0', '完成'] }
    ]
  },
  {
    id: '06',
    name: '課室',
    topic: 'While 迴圈',
    pages: '第 12–13 頁',
    tone: 'mint',
    icon: 'cycle',
    tag: 'while · <= · + 1',
    story: '課室的模擬派紙器要由 1 編號，卻會漏派或不停重複。請修好停止界線和每輪更新。',
    goal: '由 1 逐一顯示至結束編號，然後顯示完成。',
    hint: '先檢查條件，再顯示及更新；超過界線才停止。',
    success: '派紙器能順序編號，並在界線後停止。',
    effect: '派紙就緒',
    source: `number = 1
limit = {{@limit}}
while number {{boundary}} limit:
    print(number)
    number = {{update}}
print("完成")`,
    slots: [
      {
        id: 'boundary', label: '包括結束編號', answer: 1,
        options: [
          { code: '<', hint: '小於不包括結束編號，最後一份會漏掉。' },
          { code: '<=', hint: '等於界線時仍執行，更新後超過界線才停止。' },
          { code: '>', hint: '方向相反；正常起始值不會進入迴圈，界線 0 時則不能停止。' }
        ]
      },
      {
        id: 'update', label: '每輪更新編號', answer: 0,
        options: [
          { code: 'number + 1', hint: '每輪加 1，順序前進，最後令條件不成立。' },
          { code: 'number + 2', hint: '每輪跳兩個編號，會漏掉中間的一份。' },
          { code: 'number', hint: '編號沒有改變；條件成立時會無限重複，是邏輯錯誤。' }
        ]
      }
    ],
    cases: [
      { label: '派至三號', detail: '起始：1；結束：3', data: { limit: 3 }, expected: ['1', '2', '3', '完成'] },
      { label: '派至二號', detail: '起始：1；結束：2', data: { limit: 2 }, expected: ['1', '2', '完成'] },
      { label: '毋須派發', detail: '起始：1；結束：0，起始已超過界線', data: { limit: 0 }, expected: ['完成'] }
    ]
  },
  {
    id: '07',
    name: '活動統計',
    topic: '累加、平均值與計數',
    pages: '第 14–15 頁',
    tone: 'blue',
    icon: 'chart',
    tag: 'total · / · count',
    story: '活動站要統計模擬闖關分數的總和、平均和合格份數。現時三項結果都未能正確計算；所有測試列表均非空。',
    goal: '顯示總和、平均及達到 5 分的份數。',
    hint: '累加要保留舊總和；合格時只加一份，平均在迴圈後計算。',
    success: '活動站能顯示三項正確的模擬統計。',
    effect: '統計就緒',
    source: `scores = {{@scores}}
total = 0
count = 0
for value in scores:
    total = {{addValue}}
    if value >= 5:
        count = {{addCount}}
average = total {{divide}} len(scores)
print("總和：", total)
print("平均：", average)
print("合格份數：", count)`,
    slots: [
      {
        id: 'addValue', label: '逐項累加分數', answer: 2,
        options: [
          { code: 'value', hint: '每輪覆蓋總和，最後只留下最後一份分數。' },
          { code: 'total + 1', hint: '這是在數份數，沒有把每份的分數加起來。' },
          { code: 'total + value', hint: '保留舊總和，再加上本輪分數。' }
        ]
      },
      {
        id: 'addCount', label: '符合條件便計一份', answer: 1,
        options: [
          { code: 'count + value', hint: '這會累加合格分數，不是計算合格份數。' },
          { code: 'count + 1', hint: '每遇到一份合格分數，份數增加 1。' },
          { code: '1', hint: '每次把份數重設為 1，多份合格仍只記一份。' }
        ]
      },
      {
        id: 'divide', label: '總和除以份數', answer: 0,
        options: [
          { code: '/', hint: '平均等於總和除以份數；/ 的結果是小數。' },
          { code: '*', hint: '乘份數會把總和放大，並非平均。' },
          { code: '-', hint: '減去份數不能計算平均。' }
        ]
      }
    ],
    cases: [
      { label: '部分合格', detail: '模擬分數：6、8、4；合格界線：5', data: { scores: [6, 8, 4] }, expected: ['總和： 18', '平均： 6.0', '合格份數： 2'] },
      { label: '全在界線', detail: '模擬分數：5、5、5、5；合格界線：5', data: { scores: [5, 5, 5, 5] }, expected: ['總和： 20', '平均： 5.0', '合格份數： 4'] },
      { label: '全部未合格', detail: '模擬分數：1、2、3；合格界線：5', data: { scores: [1, 2, 3] }, expected: ['總和： 6', '平均： 2.0', '合格份數： 0'] }
    ]
  },
  {
    id: '08',
    name: '校園氣象',
    topic: '最大值與最小值',
    pages: '第 16–17 頁',
    tone: 'coral',
    icon: 'thermo',
    tag: '[0] · < · >',
    story: '氣象站以模擬冷暖地區的溫度測試最低及最高記錄，並非校內實測。列表均非空，包含零下值，不能把初值一律設為 0。',
    goal: '以第一項作初值，逐項比較，顯示最低及最高溫度。',
    hint: '全正數可驗出最低值誤設 0；全負數可驗出最高值誤設 0。',
    success: '氣象站在正、負溫度測試中都能找出兩個極值。',
    effect: '氣象就緒',
    source: `temps = {{@temps}}
lowest = {{initial}}
highest = {{initial}}
for value in temps:
    if value {{lower}} lowest:
        lowest = value
    if value {{higher}} highest:
        highest = value
print("最低：", lowest)
print("最高：", highest)`,
    slots: [
      {
        id: 'initial', label: '兩個記錄的初值', answer: 1,
        options: [
          { code: '0', hint: '0 未必在列表內；全正數的最低或全負數的最高會被錯記為 0。' },
          { code: 'temps[0]', hint: '兩個記錄都先使用列表中的第一個實際值。' },
          { code: 'len(temps)', hint: '項目數量不是溫度；用它作初值可能留下列表外的假記錄。' }
        ]
      },
      {
        id: 'lower', label: '更新最低溫度', answer: 0,
        options: [
          { code: '<', hint: '只有遇到更小的值才更新最低記錄。' },
          { code: '>', hint: '這會把最低記錄改成較大的值。' },
          { code: '==', hint: '只在相等時更新，不能找出後來遇到的較小值。' }
        ]
      },
      {
        id: 'higher', label: '更新最高溫度', answer: 2,
        options: [
          { code: '<', hint: '這會把最高記錄改成較小的值。' },
          { code: '==', hint: '只在相等時更新，不能找出後來遇到的較大值。' },
          { code: '>', hint: '只有遇到更大的值才更新最高記錄。' }
        ]
      }
    ],
    cases: [
      { label: '全正數溫度', detail: '模擬溫度：8、6、7；最低不是 0', data: { temps: [8, 6, 7] }, expected: ['最低： 6', '最高： 8'] },
      { label: '全負數溫度', detail: '模擬溫度：-8、-6、-7；最高不是 0', data: { temps: [-8, -6, -7] }, expected: ['最低： -8', '最高： -6'] },
      { label: '冷暖混合', detail: '模擬溫度：2、-1、5', data: { temps: [2, -1, 5] }, expected: ['最低： -1', '最高： 5'] }
    ]
  },
  {
    id: '09',
    name: '小賣部驗收',
    topic: '整合：由問題到算法',
    pages: '第 18 頁',
    tone: 'amber',
    icon: 'flag',
    tag: 'input() · int() · if',
    story: '模擬小賣部準備驗收每支 5 元的鉛筆結帳程式。請按輸入、處理、輸出的流程，拒絕零或負數數量。',
    goal: '正數顯示總額；零及負數顯示「數量不正確」。',
    hint: '「數量大於 0」不包括 0；先轉成整數，再運算和比較。',
    success: '結帳程式通過正數、零及負數三種驗收。',
    effect: '驗收通過',
    source: `quantity = input("購買數量：")
quantity = {{convert}}(quantity)
price = 5
total = price {{multiply}} quantity
if quantity {{positive}} 0:
    print("總額：", total)
else:
    print("數量不正確")`,
    slots: [
      {
        id: 'convert', label: '處理輸入文字', answer: 2,
        options: [
          { code: 'str', hint: '數量仍是文字，不能與整數 0 作大小比較，會出現運行時錯誤。' },
          { code: 'len', hint: '這會把輸入變成字數，連 "0" 和 "-2" 都變成正數。' },
          { code: 'int', hint: 'int() 讓後面的乘法和比較使用整數數量。' }
        ]
      },
      {
        id: 'multiply', label: '單價乘數量', answer: 1,
        options: [
          { code: '+', hint: '單價加數量不是總額，正數驗收會顯示錯誤價錢。' },
          { code: '*', hint: '按教材流程，以單價乘數量計算總額。' },
          { code: '-', hint: '單價減數量不是購物總額。' }
        ]
      },
      {
        id: 'positive', label: '只接受正數數量', answer: 0,
        options: [
          { code: '>', hint: '只有大於 0 的數量才顯示總額。' },
          { code: '>=', hint: '會錯誤接受數量 0，顯示總額而非數量不正確。' },
          { code: '<', hint: '方向反了，會接受負數並拒絕正數。' }
        ]
      }
    ],
    cases: [
      { label: '正數數量', detail: '單價：5 元；購買數量：3', inputs: ['3'], expected: ['總額： 15'] },
      { label: '零數量', detail: '單價：5 元；購買數量：0', inputs: ['0'], expected: ['數量不正確'] },
      { label: '負數數量', detail: '單價：5 元；購買數量：-2', inputs: ['-2'], expected: ['數量不正確'] }
    ]
  },
  {
    id: '10',
    name: '課室除錯',
    topic: '整合：追蹤、測試與除錯',
    pages: '第 19 頁',
    tone: 'violet',
    icon: 'bug',
    tag: 'while · : · + 1',
    story: '課室的模擬編號程式少了關鍵寫法，未能通過界線測試。請辨認語法和邏輯錯誤，追蹤每輪更新後的編號。',
    goal: '由起始值逐一顯示至 3；起始高於 3 時只顯示完成。',
    hint: '先檢查冒號，再檢查是否包括 3，以及每輪有沒有前進。',
    success: '課室程式通過低於、等於及高於界線的測試。',
    effect: '除錯完成',
    source: `number = {{@start}}
{{loop}}
    print(number)
    number = {{update}}
print("完成")`,
    slots: [
      {
        id: 'loop', label: '修正 While 條件行', answer: 0,
        options: [
          { code: 'while number <= 3:', hint: '冒號完整，且等於 3 時仍會執行。' },
          { code: 'while number <= 3', hint: '語法錯誤：while 行末缺少半形冒號 :，程式不能開始執行。' },
          { code: 'while number < 3:', hint: '邏輯錯誤：語法正確，但不包括 3，等於界線的測試會漏印。' }
        ]
      },
      {
        id: 'update', label: '修正每輪更新', answer: 2,
        options: [
          { code: 'number', hint: '邏輯錯誤：編號不變；起始為 2 或 3 時會無限重複。' },
          { code: 'number + 2', hint: '邏輯錯誤：由 2 直接跳到 4，漏掉界線編號 3。' },
          { code: 'number + 1', hint: '每輪加 1；更新至 4 時，下次條件不成立。' }
        ]
      }
    ],
    cases: [
      { label: '低於界線', detail: '起始：2；界線：3；更新後依次為 3、4', data: { start: 2 }, expected: ['2', '3', '完成'] },
      { label: '等於界線', detail: '起始：3；界線：3；更新後為 4', data: { start: 3 }, expected: ['3', '完成'] },
      { label: '高於界線', detail: '起始：4；界線：3；迴圈不執行', data: { start: 4 }, expected: ['完成'] }
    ]
  }
];
