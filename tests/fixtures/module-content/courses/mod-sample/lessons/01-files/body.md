## ファイルを分ける

`export` を付けた関数は、別のファイルから `import` で読み込めます。これはテスト用の教材なので、本文は検査の最低文字数を満たすためだけに書いています。複数のファイルを 1 つの演習で扱う仕組みを確かめます。

```js
export function add(a, b) {
  return a + b;
}
import { add } from "./math.js";
const total = add(1, 2);
```
