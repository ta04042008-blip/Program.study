/*
 * Explains common JavaScript error messages in plain Japanese for beginners.
 * Covers V8 (Chrome/Edge/Node), SpiderMonkey (Firefox) and JavaScriptCore (Safari) wording.
 * explain(message) -> string | null
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PSExplain = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var RULES = [
    {
      // JSON.parse errors (V8: "... is not valid JSON" / "in JSON at position", Firefox: "JSON.parse: ...", Safari: "JSON Parse error").
      re: /is not valid JSON|in JSON at position|JSON\.parse:|JSON Parse error|Unexpected end of JSON input/,
      text: function () {
        return 'JSON として読めない文字列を JSON.parse に渡しています。JSON では、キーも文字列も "（ダブルクォート）で囲み、最後の要素のあとにカンマを付けません。JSON.stringify で作った文字列を渡しているかも確認しましょう。';
      }
    },
    {
      re: /Invalid regular expression|invalid regexp|Invalid flags supplied to RegExp|invalid regular expression flag/i,
      text: function () {
        return '正規表現の書き方が正しくありません。( ) や [ ] の閉じ忘れがないか、特別な意味を持つ記号（. * + ? ( ) [ ] { } など）そのものを探したいときに前へ \\ を付けているか、フラグ（g・i など）のつづりを確認しましょう。';
      }
    },
    {
      re: /await is only valid in async function|await.*only.*async/,
      text: function () {
        return 'await は、async を付けた関数の中でだけ使えます。await を書いた関数の宣言を async function 名前() { ... } のように変えましょう。';
      }
    },
    {
      re: /実際: Promise$/,
      text: function () {
        return '結果が Promise（まだ終わっていない処理の「約束」）になっています。async 関数の結果を使うときは await を付けて、処理が終わるのを待ちましょう。';
      }
    },
    {
      re: /(?:ReferenceError: )?(?:(\S+) is not defined|Can't find variable: (\S+))/,
      text: function (m) {
        var name = m[1] || m[2];
        return '「' + name + '」という名前の変数・関数が見つかりません。つづりや大文字・小文字の違い（例: Console と console）、宣言する前に使っていないか、別の関数の中で宣言していないかを確認しましょう。';
      }
    },
    {
      re: /Cannot access '([^']+)' before initialization|can't access lexical declaration '([^']+)' before initialization|Cannot access uninitialized variable/,
      text: function (m) {
        var name = m[1] || m[2];
        return (name ? '「' + name + '」' : '変数') + 'を、let / const で宣言するより前の行で使っています。宣言の行を上に移動しましょう。';
      }
    },
    {
      re: /Assignment to constant variable|invalid assignment to const|Attempted to assign to readonly property/,
      text: function () {
        return 'const で宣言した定数に、別の値を代入しようとしています。値を変える必要がある変数は let で宣言しましょう。';
      }
    },
    {
      re: /(?:Identifier '([^']+)' has already been declared|redeclaration of (?:let|const) (\S+)|Cannot declare a (?:let|const) variable twice: '([^']+)')/,
      text: function (m) {
        var name = m[1] || m[2] || m[3];
        return '「' + name + '」を2回宣言しています。2回目以降は let / const を付けずに代入するか、別の名前にしましょう。';
      }
    },
    {
      re: /(\S+) is not iterable|is not iterable|undefined is not a function \(near '\.\.\./,
      text: function (m) {
        var name = m[1] && /^[\w$.]+$/.test(m[1]) ? '「' + m[1] + '」' : 'その値';
        return name + 'は、for...of やスプレッド構文（...）、分割代入 [a, b] で 1 つずつ取り出せるもの（配列・文字列・Map・Set など）ではありません。値が配列になっているか、undefined や数・ふつうのオブジェクトを渡していないかを確認しましょう。オブジェクトのキーを回したいときは Object.keys(obj) を使います。';
      }
    },
    {
      re: /Class constructor (\S+) cannot be invoked without 'new'|class constructors must be invoked with 'new'|Cannot call a class constructor without \|new\|/,
      text: function (m) {
        return (m[1] ? 'クラス「' + m[1] + '」' : 'クラス') + 'を、new を付けずに呼び出しています。インスタンスを作るときは new クラス名(...) と書きましょう。';
      }
    },
    {
      re: /Cannot set propert(?:y|ies) of (undefined|null)(?: \(setting '([^']+)'\))?|can't assign to property "([^"]+)" on (undefined|null)/,
      text: function (m) {
        var kind = m[1] || m[4];
        var prop = m[2] || m[3];
        return kind + ' に' + (prop ? 'プロパティ「' + prop + '」' : 'プロパティ') + 'を書きこもうとしています。書きこむ先のオブジェクトを先に作ってあるか（例: obj.a = {}; のあとで obj.a.b = 1;）、変数に値が入っているかを確認しましょう。';
      }
    },
    {
      re: /Invalid array length|Invalid count value|Invalid string length|repeat count must be|digits argument must be between|precision .* out of range/,
      text: function () {
        return '数の範囲として使えない値を渡しています。配列の長さ・repeat の回数は 0 以上の整数、toFixed の桁数は 0〜100 にしましょう。計算の結果がマイナスや小数、とても大きな数になっていないか確認しましょう。';
      }
    },
    {
      re: /(\S+) is not a function/,
      text: function (m) {
        return '「' + m[1] + '」は関数ではないので ( ) を付けて呼び出せません。名前のつづり（例: tolowercase → toLowerCase）や、その値が本当に関数・配列・文字列かを確認しましょう。';
      }
    },
    {
      re: /Cannot read propert(?:y|ies) of (undefined|null)(?: \(reading '([^']+)'\))?|can't access property "([^"]+)", \S+ is (undefined|null)|(undefined|null) is not an object/,
      text: function (m) {
        var kind = m[1] || m[4] || m[5];
        var prop = m[2] || m[3];
        return kind + ' の' + (prop ? 'プロパティ「' + prop + '」' : 'プロパティ') + 'を読もうとしています。その手前の変数に値が入っているか、関数が return で値を返しているか、配列の範囲外（存在しない番号）を指定していないかを確認しましょう。';
      }
    },
    {
      re: /Unexpected end of input|missing \} after|expected expression, got end of script|Unexpected EOF/,
      text: function () {
        return 'プログラムが途中で終わっています。{ } や ( ) 、クォートの閉じ忘れがないか確認しましょう。開き括弧と閉じ括弧の数が同じになっているかを数えてみるのがおすすめです。';
      }
    },
    {
      re: /missing \) after argument list|missing \) after|Unexpected token '\)'|Unexpected token ';'/,
      text: function () {
        return '括弧 ( ) の対応が合っていません。関数呼び出しの ) の閉じ忘れや、文字列の途中で区切りの , や + が抜けていないかを確認しましょう。';
      }
    },
    {
      re: /Invalid or unexpected token|illegal character|Invalid character/,
      text: function () {
        return 'JavaScript では使えない文字があります。全角の記号（（ ）や ； や ” など）や全角スペースが混ざっていないか、文字列のクォートを閉じ忘れていないかを確認しましょう。';
      }
    },
    {
      re: /Unexpected token|Unexpected identifier|unexpected token|Unexpected keyword/,
      text: function () {
        return '文法として正しくない書き方があります。エラーが出た付近で、括弧の閉じ忘れ・カンマやセミコロンの過不足・予約語（if や function など）の使い方を確認しましょう。';
      }
    },
    {
      re: /Maximum call stack size exceeded|too much recursion/,
      text: function () {
        return '関数が自分自身を呼び出し続けて止まらなくなっています（終わらない再帰）。終了条件が正しく書かれているか確認しましょう。';
      }
    },
    {
      re: /実際: undefined$/,
      text: function () {
        return '関数の結果が undefined になっています。return で値を返し忘れていないか（console.log で表示するだけになっていないか）確認しましょう。';
      }
    }
  ];

  function explain(message) {
    if (!message) return null;
    var msg = String(message);
    for (var i = 0; i < RULES.length; i++) {
      var m = msg.match(RULES[i].re);
      if (m) return RULES[i].text(m);
    }
    return null;
  }

  return { explain: explain };
});
