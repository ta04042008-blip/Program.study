## 日付と時刻を表す Date

予定の日付や、締め切りまでの日数など、プログラムでは日付をよく扱います。JavaScript では **`Date`** で日付と時刻を表します。

```js
const now = new Date(); // 今の日時
const day = new Date(2026, 0, 15); // 2026 年 1 月 15 日 0 時 0 分
console.log(day.getFullYear()); // 2026
console.log(day.getMonth());    // 0（1 月）
console.log(day.getDate());     // 15
console.log(day.getDay());      // 4（木曜日）
```

`new Date(年, 月, 日)` で、その日の 0 時を作れます。気をつけたいのは **月が 0 から始まる** ことです。1 月は `0`、12 月は `11` です。表示するときは 1 を足します。

| メソッド | 取り出すもの |
| --- | --- |
| `getFullYear()` | 年（2026 など） |
| `getMonth()` | 月（**0〜11**） |
| `getDate()` | 日（1〜31） |
| `getDay()` | 曜日（**0 が日曜日**、6 が土曜日） |
| `getHours()` / `getMinutes()` | 時・分 |

## 曜日を日本語にする

曜日は数で返るので、配列を使って日本語にします。

```js
const names = ["日", "月", "火", "水", "木", "金", "土"];
const d = new Date(2026, 4, 5);
console.log((d.getMonth() + 1) + "月" + d.getDate() + "日（" + names[d.getDay()] + "）"); // 5月5日（火）
```

## 日付の計算

2 つの `Date` を引き算すると、その間の **ミリ秒**（1000 分の 1 秒）が得られます。1 日は `24 * 60 * 60 * 1000` ミリ秒なので、割ると日数になります。

```js
const DAY = 24 * 60 * 60 * 1000;
const start = new Date(2026, 0, 1);
const end = new Date(2026, 2, 1);
console.log((end - start) / DAY); // 59
```

夏時間（サマータイム）がある地域では、1 日が 23 時間や 25 時間になる日があり、割った結果が 59.04 のように少しずれることがあります。日数にするときは `Math.round` で整数にしておくと安全です。

日を足すときは、`new Date(年, 月, 日 + n)` のように、日に足した値で作り直します。日が月の日数を超えても、自動で次の月に繰り上がります。

```js
const d = new Date(2026, 0, 30);
const later = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 5);
console.log(later.getMonth() + 1); // 2
console.log(later.getDate());      // 4
```

## Date は書きかえられる

`setDate` などのメソッドで、`Date` の中身を書きかえることもできます。ただし、関数に渡された `Date` を書きかえると、呼び出した側の日付まで変わってしまいます。新しい `Date` を作って返すほうが安全です。

```js
function addDaysBad(date, n) {
  date.setDate(date.getDate() + n);
  return date;
}
const today = new Date(2026, 0, 10);
addDaysBad(today, 3);
console.log(today.getDate()); // 13（元の日付まで変わってしまった）
```

## 文字列にする：toISOString と時差

`toISOString()` は `"2026-01-15T00:00:00.000Z"` のような、世界共通の書き方の文字列を返します。保存や JSON でのやり取りに便利です。ただし、末尾の `Z` は **世界標準時（UTC）** の時刻という意味です。日本（UTC より 9 時間進んでいる）で `new Date(2026, 0, 15)` を `toISOString()` すると、9 時間前の `"2026-01-14T15:00:00.000Z"` になります。

画面に日付を表示するときは、`getFullYear()` などで取り出して組み立てると、見ている人の地域の日付になります。
