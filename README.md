# 神々の一手

神々を率いて戦う、1人用のカードバトル。スマホのブラウザですぐ遊べます。

**遊ぶ** → https://dnaito13004000-byte.github.io/kamigami/

- アプリのインストールも登録もいりません
- 記録は遊んだ端末のブラウザに自動で残ります
- 縦画面向けです

## 開発メモ

- ビルドなしのHTML/CSS/JS。`python3 -m http.server 8000` で動きます
- ファイルを直したら `index.html` の `?v=` も書き換えます
- 記録（localStorage の `kamigami-v1`）は、項目を足すだけにして、名前や意味を変えません
- 使う効果音はCC0のものだけ。出どころは `sfx/README.md`
