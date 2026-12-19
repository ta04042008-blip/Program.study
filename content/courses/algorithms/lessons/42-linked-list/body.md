## 「次」を指してつなぐ

配列は、値が番号順にすき間なく並んだ入れ物です。これに対して **連結リスト** は、値を 1 つずつ入れた **ノード** が、それぞれ「次のノード」を指してつながったものです。

```text
{ value: 1 } → { value: 2 } → { value: 3 } → null
```

JavaScript では、ノードを `{ value, next }` のオブジェクトで表せます。`next` が次のノード、最後のノードの `next` は `null` です。

```js
const third = { value: 3, next: null };
const second = { value: 2, next: third };
const head = { value: 1, next: second };
console.log(head.next.next.value); // 3
```

先頭のノード（`head`）さえ分かれば、`next` をたどって全部のノードに行けます。

## たどる

`node` を先頭から始めて、`null` になるまで `node = node.next` で進みます。

```js
const head = { value: "あ", next: { value: "い", next: null } };
let node = head;
let text = "";
while (node !== null) {
  text += node.value;
  node = node.next;
}
console.log(text); // あい
```

## 先頭に足すのは速い

先頭に新しい値を足すには、新しいノードの `next` を今の先頭にして、それを新しい先頭にするだけです。配列の `unshift` は全部の値を 1 つずつずらしますが、連結リストならリストが長くても一瞬です。

```js
let head = null;
head = { value: 2, next: head };
head = { value: 1, next: head };
console.log(head.value, head.next.value); // 1 2
```

配列から連結リストを作るときは、後ろの値から順に先頭に足していくと、元の順番になります。

## 逆順にする

各ノードの `next` を「1 つ前のノード」に向けかえると、リストが逆順になります。向けかえる前に、`next` を別の変数に取っておくのがポイントです（向けかえたあとでは、次のノードが分からなくなるため）。

## 配列との使い分け

| | 配列 | 連結リスト |
| --- | --- | --- |
| i 番目を見る | すぐ（`a[i]`） | 先頭から i 回たどる |
| 先頭に足す・消す | 全体をずらす | すぐ |

## まとめ

- 連結リストは、`{ value, next }` のノードが次を指してつながったもの。最後の `next` は `null`
- 先頭から `next` をたどって全部の値を見る
- 先頭に足すのは速い。逆順は、`next` を取っておいてから前のノードに向けかえる
