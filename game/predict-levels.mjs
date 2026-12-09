// Prediction exercises use only the sandboxed Python teaching subset.
// expected records print() lines only; input() prompts are not output lines.
export const PREDICT = {
  '01': {
    title: '報到名牌會變嗎？',
    mission: '追蹤迎新報到處的文字變量，先預測，再用模擬及追蹤紀錄核對。',
    hint: '賦值時會先算右邊的文字。之後改動 name，想想是否也有重新賦值給 tag。',
    source: `name = input("名字：")
tag = "訪客：" + name
print(tag)
name = "已報到"
print(name)
print(tag)`,
    cases: [
      {
        label: '小晴報到', detail: '輸入虛構名字：小晴。', inputs: ['小晴'],
        expected: ['訪客：小晴', '已報到', '訪客：小晴'],
        question: '三次 print() 依次顯示甚麼？每行寫一項，不寫輸入提示。', ask: 'output'
      },
      {
        label: '阿澄報到', detail: '輸入虛構名字：阿澄。', inputs: ['阿澄'],
        expected: ['訪客：阿澄', '已報到', '訪客：阿澄'],
        question: '改用這個名字，三次 print() 依次顯示甚麼？每行寫一項。', ask: 'output'
      }
    ]
  },
  '02': {
    title: '買間尺後剩多少？',
    mission: '按小賣部付款次序追蹤數值，先預測輸出，再模擬核對。',
    hint: '先把輸入文字轉成整數，再算付款。money 的新值要用原有餘款減去 total。',
    source: `money = 30
price = 4
quantity = input("間尺數量：")
quantity = int(quantity)
total = price * quantity
money = money - total
print("付款：", total)
print("餘款：", money)`,
    cases: [
      {
        label: '買三把間尺', detail: '帶備 30 元；每把 4 元；輸入數量：3。', inputs: ['3'],
        expected: ['付款： 12', '餘款： 18'],
        question: '付款及餘款兩行會顯示甚麼？保留文字與數值之間的空格。', ask: 'output'
      },
      {
        label: '買五把間尺', detail: '帶備 30 元；每把 4 元；輸入數量：5。', inputs: ['5'],
        expected: ['付款： 20', '餘款： 10'],
        question: '這次兩行會顯示甚麼？不要把 input() 的提示寫進答案。', ask: 'output'
      }
    ]
  },
  '03': {
    title: '新書加入哪一格？',
    mission: '追蹤圖書館字串索引及列表加入項目前後的變化，再模擬比較。',
    hint: '索引由 0 開始。append() 在末尾加入一項；留意兩次 len() 執行的時點。',
    source: `text = {{@text}}
books = {{@books}}
print(text[1])
print(len(books))
books.append({{@newBook}})
print(books[2])
print(len(books))`,
    cases: [
      {
        label: '加入詩歌集', detail: '文字：科學誌；原有書目：故事集、地圖冊；新書：詩歌集。',
        data: { text: '科學誌', books: ['故事集', '地圖冊'], newBook: '詩歌集' },
        expected: ['學', '2', '詩歌集', '3'],
        question: '四次 print() 依次顯示甚麼？每行寫一項。', ask: 'output'
      },
      {
        label: '加入故事集', detail: '文字：圖畫集；原有書目：科學誌、詩歌集；新書：故事集。',
        data: { text: '圖畫集', books: ['科學誌', '詩歌集'], newBook: '故事集' },
        expected: ['畫', '2', '故事集', '3'],
        question: '換了書目後，四行輸出依次是甚麼？', ask: 'output'
      }
    ]
  },
  '04': {
    title: '獎章界線差一分',
    mission: '在獎勵站追蹤比較結果及分支，先預測，再用模擬核對。',
    hint: '==、> 與 >= 問的是不同問題。if 成立後會跳過 elif；沒有縮排的最後一行仍會執行。',
    source: `score = {{@score}}
print(score == 70)
if score > 70:
    print("金章")
elif score >= 50:
    print("銀章")
else:
    print("再試")
print("已核對")`,
    cases: [
      {
        label: '剛好七十分', detail: '模擬分數：70；金章條件是大於 70。', data: { score: 70 },
        expected: ['True', '銀章', '已核對'],
        question: '依次寫出布爾值、獎章訊息及最後訊息。', ask: 'output'
      },
      {
        label: '高一分', detail: '模擬分數：71；使用同一組判斷。', data: { score: 71 },
        expected: ['False', '金章', '已核對'],
        question: '這次程式會顯示哪三行？布爾值用 Python 的寫法。', ask: 'output'
      }
    ]
  },
  '05': {
    title: '上架與貼標籤',
    mission: '分開追蹤文具室的兩個 for 迴圈，預測指定結果，再模擬比較。',
    hint: '第一個迴圈逐項讀物品；第二個使用 range()。沒有輪次時，迴圈不會賦新值給 number。',
    source: `items = {{@items}}
rounds = {{@rounds}}
number = -1
for item in items:
    print(item + " 已上架")
for number in range(rounds):
    print("標籤", number)
print("完成")`,
    cases: [
      {
        label: '上架並貼標籤', detail: '物品：膠水、畫紙；標籤輪次：2。',
        data: { items: ['膠水', '畫紙'], rounds: 2 },
        expected: ['膠水 已上架', '畫紙 已上架', '標籤 0', '標籤 1', '完成'],
        question: '兩個迴圈及最後一行合共顯示甚麼？按次序逐行寫。', ask: 'output'
      },
      {
        label: '毋須貼標籤', detail: '物品：間尺；標籤輪次：0；number 的初值是 -1。',
        data: { items: ['間尺'], rounds: 0 }, expected: ['間尺 已上架', '完成'],
        question: '程式全部執行完畢時，變量 number 的值是多少？只寫數值。',
        ask: 'variable', variable: 'number', expectedValue: '-1'
      }
    ]
  },
  '06': {
    title: '派紙倒數',
    mission: '追蹤課室剩餘紙張的條件、顯示及更新，預測後用模擬核對。',
    hint: '每輪先檢查 papers > 0，再顯示舊值，最後減 1。開始時條件不成立便跳過迴圈。',
    source: `papers = {{@papers}}
while papers > 0:
    print("剩餘：", papers)
    papers = papers - 1
print("派紙完成")`,
    cases: [
      {
        label: '剩三張紙', detail: '模擬剩餘紙張：3；每輪派出一張。', data: { papers: 3 },
        expected: ['剩餘： 3', '剩餘： 2', '剩餘： 1', '派紙完成'],
        question: '派紙倒數會依次顯示哪幾行？包括迴圈後的訊息。', ask: 'output'
      },
      {
        label: '沒有紙要派', detail: '模擬剩餘紙張：0；仍會檢查 while 條件。', data: { papers: 0 },
        expected: ['派紙完成'],
        question: '程式全部執行完畢時，變量 papers 的值是多少？只寫數值。',
        ask: 'variable', variable: 'papers', expectedValue: '0'
      }
    ]
  },
  '07': {
    title: '累計與待練份數',
    mission: '在活動統計站逐輪記下累計及低分份數，預測後模擬核對。',
    hint: 'total 加本輪分數，count 只在低於界線時加一份。average 在所有輪次後才用 / 計算。',
    source: `scores = {{@scores}}
total = 0
count = 0
for value in scores:
    total = total + value
    if value < 5:
        count = count + 1
    print("累計：", total)
average = total / len(scores)
print("待練份數：", count)`,
    cases: [
      {
        label: '三份分數', detail: '模擬分數：5、4、7；待練界線：低於 5。', data: { scores: [5, 4, 7] },
        expected: ['累計： 5', '累計： 9', '累計： 16', '待練份數： 1'],
        question: '每輪累計及最後待練份數會顯示甚麼？按次序逐行寫。', ask: 'output'
      },
      {
        label: '四份分數', detail: '模擬分數：4、5、6、7；列表非空。', data: { scores: [4, 5, 6, 7] },
        expected: ['累計： 4', '累計： 9', '累計： 15', '累計： 22', '待練份數： 1'],
        question: '程式全部執行完畢時，變量 average 的值是多少？用 Python 的小數寫法。',
        ask: 'variable', variable: 'average', expectedValue: '5.5'
      }
    ]
  },
  '08': {
    title: '何時刷新高溫？',
    mission: '追蹤校園氣象站的模擬極值記錄，預測後用條件追蹤核對。',
    hint: '兩個初值都來自第一項。只有嚴格較大才顯示「新高」；相等時不更新，負數也照樣比較。',
    source: `temps = {{@temps}}
highest = temps[0]
lowest = temps[0]
for value in temps:
    if value > highest:
        highest = value
        print("新高：", highest)
    if value < lowest:
        lowest = value
print("最低：", lowest)`,
    cases: [
      {
        label: '相同高溫再出現', detail: '模擬溫度：8、8、6、9；不是校內實測。', data: { temps: [8, 8, 6, 9] },
        expected: ['新高： 9', '最低： 6'],
        question: '哪些輪次會顯示新高？寫出程式實際顯示的全部行。', ask: 'output'
      },
      {
        label: '全是零下溫度', detail: '模擬溫度：-4、-6、-4、-2；列表非空。', data: { temps: [-4, -6, -4, -2] },
        expected: ['新高： -2', '最低： -6'],
        question: '程式全部執行完畢時，變量 highest 的值是多少？只寫數值。',
        ask: 'variable', variable: 'highest', expectedValue: '-2'
      }
    ]
  },
  '09': {
    title: '剛好夠錢也要驗收',
    mission: '按小賣部驗收的輸入、處理及分支次序，預測輸出，再模擬核對。',
    hint: '先判斷數量是否有效，才進入付款檢查。留意 <= 包括相等；最後訊息在所有分支之外。',
    source: `quantity = input("鉛筆數量：")
quantity = int(quantity)
price = 5
money = 20
if quantity > 0:
    total = price * quantity
    if total <= money:
        print("餘款：", money - total)
    else:
        print("款項不足")
else:
    print("數量不正確")
print("驗收完成")`,
    cases: [
      {
        label: '剛好用盡款項', detail: '帶備 20 元；鉛筆每支 5 元；輸入數量：4。', inputs: ['4'],
        expected: ['餘款： 0', '驗收完成'],
        question: '這次驗收會顯示哪兩行？保留 print() 加入的空格。', ask: 'output'
      },
      {
        label: '零數量驗收', detail: '帶備 20 元；鉛筆每支 5 元；輸入數量：0。', inputs: ['0'],
        expected: ['數量不正確', '驗收完成'],
        question: '這次會走哪個分支？寫出全部實際輸出，不寫輸入提示。', ask: 'output'
      }
    ]
  },
  '10': {
    title: '先更新還是先顯示？',
    mission: '在課室除錯站檢查更新時點及界線，先預測，再用逐行追蹤比較。',
    hint: '這段程式先加 1 才顯示。條件用 <，要以檢查當刻的 number 決定是否執行下一輪。',
    source: `number = {{@start}}
while number < 3:
    number = number + 1
    print("更新後：", number)
print("檢查完成")`,
    cases: [
      {
        label: '起始低於界線', detail: '起始 number：1；條件界線：3；先更新再顯示。', data: { start: 1 },
        expected: ['更新後： 2', '更新後： 3', '檢查完成'],
        question: '程式依次顯示甚麼？留意顯示值與檢查條件時的值。', ask: 'output'
      },
      {
        label: '起始等於界線', detail: '起始 number：3；使用同一個 < 條件。', data: { start: 3 },
        expected: ['檢查完成'],
        question: '程式全部執行完畢時，變量 number 的值是多少？只寫數值。',
        ask: 'variable', variable: 'number', expectedValue: '3'
      }
    ]
  }
};
