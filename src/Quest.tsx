import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import "./quest.css";

const QuestActive = createContext(true);
export default function Quest({ active = true }: { active?: boolean }) {
  return <QuestActive.Provider value={active}><div className="quest-app" data-active={active}><CompositionPage /></div></QuestActive.Provider>;
}


type StatKey = "melody" | "harmony" | "rhythm" | "ear" | "creativity";
type EnemyType = "slime" | "ghost" | "dragon" | "metronome" | "shadow";
type CompositionMode = "menu" | "battle" | "sugoroku";
const enemySprites: Record<EnemyType, string> = {
  slime: "slime-round.png",
  ghost: "ghost-3d.png",
  shadow: "shadow.png",
  dragon: "dragon.png",
  metronome: "metronome-3d.png"
};
type FighterKey = "teacher" | "cat";

type Choice = {
  id: string;
  label: string;
  result: string;
  correct: boolean;
  changes: Partial<Record<StatKey, number>>;
};

type BattleSnapshot = {
  selected: Choice | null; score: number; teacherHp: number; catHp: number;
  catEntered: boolean; enemyIndex: number; enemyHp: number; lastHit: number;
  stats: Record<StatKey, number>;
};

type Stage = {
  id: string;
  title: string;
  teacherLine: string;
  catLine: string;
  question: string;
  explanation: string;
  rule: string;
  choices: Choice[];
};

type Enemy = {
  name: string;
  type: EnemyType;
  hp: number;
  weakPoint: string;
};

const statLabels: Record<StatKey, string> = {
  melody: "メロディ",
  harmony: "コード",
  rhythm: "リズム",
  ear: "耳",
  creativity: "発想"
};

const fighterLabels = {
  teacher: "作曲先生",
  cat: "作曲ネコ"
} as const;

const enemies: Enemy[] = [
  { name: "迷子キー・スライム", type: "slime", hp: 92, weakPoint: "トニックで曲の帰る場所を決める" },
  { name: "進行ぐちゃぐちゃゴースト", type: "ghost", hp: 98, weakPoint: "度数でコード進行を見る" },
  { name: "着地ミス・シャドウ", type: "shadow", hp: 88, weakPoint: "コード構成音へ着地する" },
  { name: "スケール迷宮ドラゴン", type: "dragon", hp: 118, weakPoint: "キーとスケールの地図を持つ" },
  { name: "裏拍はぐれメトロノーム", type: "metronome", hp: 102, weakPoint: "強拍と裏拍を感じる" },
  { name: "サビ前ぬるま湯ゴースト", type: "ghost", hp: 96, weakPoint: "VからIへの解決で盛り上げる" },
  { name: "借用コード・ドラゴン", type: "dragon", hp: 122, weakPoint: "同主短調から色を借りる" },
  { name: "低音ふらつきスライム", type: "slime", hp: 92, weakPoint: "ベースラインで流れを作る" },
  { name: "反復あきあきシャドウ", type: "shadow", hp: 98, weakPoint: "反復と変化をセットにする" },
  { name: "耳コピ濁流メトロノーム", type: "metronome", hp: 108, weakPoint: "拍・低音・キーから分解する" },
  { name: "音域はみ出しドラゴン", type: "dragon", hp: 116, weakPoint: "歌える音域にメロディを収める" },
  { name: "ミックス濁りゴースト", type: "ghost", hp: 104, weakPoint: "低域と主役の場所を整理する" }
];

const stages: Stage[] = [
  {
    id: "compose-01",
    title: "明るい曲の出発点",
    teacherLine: "まずはキーを決めると、迷子になりにくいよ。",
    catLine: "ぼくはCメジャーなら黒鍵少なくて助かるにゃ。",
    question: "Cメジャーキーで、いちばん安定して終わった感じがするコードは？",
    explanation: "CメジャーではIのコードであるCがトニック。終止感や帰ってきた感を作りやすい。",
    rule: "キーのIは家。迷ったら一度トニックへ帰る。",
    choices: [
      { id: "a", label: "C", result: "正解。Cメジャーの家に帰って、曲が落ち着いた。", correct: true, changes: { harmony: 12, ear: 6 } },
      { id: "b", label: "Dm", result: "少し浮いた感じ。Dmはiiで、次へ進みたくなるコード。", correct: false, changes: { harmony: 3 } },
      { id: "c", label: "Bdim", result: "緊張感が強い。Bdimはvii°で、解決したくなる響き。", correct: false, changes: { ear: 3 } }
    ]
  },
  {
    id: "compose-02",
    title: "王道進行の骨格",
    teacherLine: "ポップスっぽさは、コードの流れから作れるよ。",
    catLine: "寝起きでも聞いたことある進行にゃ。",
    question: "Cメジャーで「C → G → Am → F」は、度数で言うと？",
    explanation: "C=I、G=V、Am=vi、F=IV。ポップスでよく使われるI-V-vi-IV。",
    rule: "コード進行はコード名だけでなく、度数で覚えると移調できる。",
    choices: [
      { id: "a", label: "I → V → vi → IV", result: "正解。キーを変えても使える王道パターンを掴めた。", correct: true, changes: { harmony: 12, creativity: 5 } },
      { id: "b", label: "I → IV → V → I", result: "これは基本終止の流れ。王道だけど今回の並びとは違う。", correct: false, changes: { harmony: 4 } },
      { id: "c", label: "vi → IV → I → V", result: "これもよくあるが、最初がAmの時の見方。今回はCから始まる。", correct: false, changes: { harmony: 4 } }
    ]
  },
  {
    id: "compose-03",
    title: "メロディの着地点",
    teacherLine: "メロディは、コードの音に着地すると安定しやすいよ。",
    catLine: "着地失敗すると、肉球がむずむずするにゃ。",
    question: "Cコードが鳴っている時、安定して聞こえやすい音の組み合わせは？",
    explanation: "Cコードの構成音はC/E/G。強拍や長く伸ばす音に置くと安定しやすい。",
    rule: "長く伸ばす音は、今鳴っているコードの構成音を候補にする。",
    choices: [
      { id: "a", label: "C・E・G", result: "正解。コードの上に自然に乗るメロディになった。", correct: true, changes: { melody: 12, ear: 6 } },
      { id: "b", label: "D・F・A", result: "Dmの香りが出る。使えるけどC上では少し浮きやすい。", correct: false, changes: { melody: 3 } },
      { id: "c", label: "F・A・C", result: "Fコードの響きに寄る。C上では色は出るが安定とは別。", correct: false, changes: { ear: 3 } }
    ]
  },
  {
    id: "compose-04",
    title: "スケールの選び方",
    teacherLine: "スケールは使っていい音の地図みたいなもの。",
    catLine: "地図なしで散歩すると知らない路地に入るにゃ。",
    question: "Aマイナーの自然短音階に含まれる音は？",
    explanation: "AナチュラルマイナーはA/B/C/D/E/F/G。Cメジャーと同じ音を使う平行調。",
    rule: "平行調は同じ音を使うが、帰る場所が違う。",
    choices: [
      { id: "a", label: "A・B・C・D・E・F・G", result: "正解。白鍵だけでAマイナーの世界を作れた。", correct: true, changes: { melody: 8, harmony: 8 } },
      { id: "b", label: "A・B・C#・D・E・F#・G#", result: "これはAメジャー寄り。明るさが出てしまう。", correct: false, changes: { ear: 4 } },
      { id: "c", label: "A・Bb・C・D・Eb・F・G", result: "別のモード感が出る。自然短音階とは違う。", correct: false, changes: { melody: 3 } }
    ]
  },
  {
    id: "compose-05",
    title: "リズムのノリ",
    teacherLine: "同じ音でも、リズムで表情が変わるよ。",
    catLine: "ぼくは裏拍でしっぽを振るタイプにゃ。",
    question: "4/4拍子で、2拍目と4拍目を強く感じるノリは？",
    explanation: "2拍目と4拍目を強調する感覚はバックビート。ポップス、ロック、R&Bで重要。",
    rule: "ノリを変えたい時は、音程より先に強拍の位置を変える。",
    choices: [
      { id: "a", label: "バックビート", result: "正解。曲に前へ進むグルーヴが出た。", correct: true, changes: { rhythm: 12, creativity: 4 } },
      { id: "b", label: "ワルツ", result: "ワルツは3拍子。今回は4/4の2・4拍目の話。", correct: false, changes: { rhythm: 3 } },
      { id: "c", label: "全拍アクセント", result: "力は出るけど単調になりやすい。2・4の揺れとは違う。", correct: false, changes: { rhythm: 4 } }
    ]
  },
  {
    id: "compose-06",
    title: "サビ前の緊張感",
    teacherLine: "サビ前は、帰りたい感じを強くすると盛り上がるよ。",
    catLine: "ごはん前のぼくと同じ緊張感にゃ。",
    question: "Cメジャーで、Cへ戻りたい力を作りやすいコードは？",
    explanation: "GはVでドミナント。Cへ解決したくなる力が強い。",
    rule: "盛り上げたい直前は、VからIへの解決を使う。",
    choices: [
      { id: "a", label: "G", result: "正解。GからCへ戻る力でサビの入口が強くなった。", correct: true, changes: { harmony: 10, melody: 4 } },
      { id: "b", label: "C", result: "すでに家にいるので、緊張感は作りにくい。", correct: false, changes: { harmony: 3 } },
      { id: "c", label: "Am", result: "切なさは作れるが、Cへの強い解決感はGほどではない。", correct: false, changes: { ear: 4 } }
    ]
  },
  {
    id: "compose-07",
    title: "借用コードの色",
    teacherLine: "一瞬だけ外の世界のコードを借りると、景色が変わるよ。",
    catLine: "借りたら返す。コードも毛布も同じにゃ。",
    question: "Cメジャーで、急に少し切ない色を足す時に使われやすい借用コードは？",
    explanation: "Fmは同主短調Cマイナーから借りたiv。Cメジャー内にないAbを含み、切ない色が出る。",
    rule: "明るい曲に一瞬だけ同主短調のコードを借りると、感情の影が出る。",
    choices: [
      { id: "a", label: "Fm", result: "正解。明るい景色に少し影が差して、切なさが出た。", correct: true, changes: { harmony: 12, creativity: 8 } },
      { id: "b", label: "Dm", result: "Cメジャー内のii。自然だが、借用コードの驚きは少ない。", correct: false, changes: { harmony: 3 } },
      { id: "c", label: "G", result: "ドミナントとして強いが、切ない借用感とは違う。", correct: false, changes: { ear: 4 } }
    ]
  },
  {
    id: "compose-08",
    title: "ベースラインの役割",
    teacherLine: "低音は曲の足場。動かすと景色が変わるよ。",
    catLine: "足場がぐらぐらだと昼寝できないにゃ。",
    question: "C → G/B → Am のように、低音がC→B→Aと下がる動きの効果は？",
    explanation: "ベースが順番に下がると、コード進行につながりと物語性が生まれやすい。",
    rule: "コードが普通でも、ベースを順番に動かすと流れが生まれる。",
    choices: [
      { id: "a", label: "滑らかな下降感が出る", result: "正解。コード同士が線でつながって聞こえた。", correct: true, changes: { harmony: 8, melody: 6 } },
      { id: "b", label: "必ず転調する", result: "ベースが動いても、必ずキーが変わるわけではない。", correct: false, changes: { harmony: 3 } },
      { id: "c", label: "リズムが3拍子になる", result: "低音の動きと拍子は別。拍子は小節内の拍のまとまり。", correct: false, changes: { rhythm: 3 } }
    ]
  },
  {
    id: "compose-09",
    title: "メロディの反復",
    teacherLine: "良いメロディは、少し繰り返して少し変えると覚えやすい。",
    catLine: "同じ鳴き声ばかりだと先生に怒られるにゃ。",
    question: "短いフレーズを繰り返し、最後だけ変える作り方の良さは？",
    explanation: "反復で記憶に残り、変化で飽きにくくなる。メロディ作りの基本。",
    rule: "覚えやすさは反復、面白さは少しの変化で作る。",
    choices: [
      { id: "a", label: "覚えやすく、飽きにくくなる", result: "正解。耳に残るフックの作り方が見えてきた。", correct: true, changes: { melody: 12, creativity: 6 } },
      { id: "b", label: "必ず暗い曲になる", result: "反復は明暗を決めない。明暗は音階やコードの影響が大きい。", correct: false, changes: { melody: 3 } },
      { id: "c", label: "コードが不要になる", result: "メロディは強くなるが、コードの支えは別に効く。", correct: false, changes: { harmony: 3 } }
    ]
  },
  {
    id: "compose-10",
    title: "耳コピのコツ",
    teacherLine: "耳コピは才能より、分解の順番が大事。",
    catLine: "全部一気に聞くと眠くなるにゃ。",
    question: "耳コピを始める時、最初に掴むと楽になりやすいものは？",
    explanation: "キーやベース音、拍の位置を先に掴むと、メロディやコードの候補が絞れる。",
    rule: "耳コピは、拍・低音・キーの順に手がかりを減らす。",
    choices: [
      { id: "a", label: "拍と低音の動き", result: "正解。曲の骨格が見えて、音を探しやすくなった。", correct: true, changes: { ear: 12, rhythm: 5 } },
      { id: "b", label: "全パートを同時に完璧に取る", result: "難易度が高すぎる。まず骨格を掴む方が早い。", correct: false, changes: { ear: 3 } },
      { id: "c", label: "音色の名前だけ当てる", result: "音色も大事だが、作曲理解には音の動きが先。", correct: false, changes: { creativity: 3 } }
    ]
  }
];

const extraStages: Stage[] = [
  {
    id: "compose-11",
    title: "ドラムの土台",
    teacherLine: "ドラムは、曲の床を作るパートだよ。",
    catLine: "床が抜けると、ぼくの昼寝も落ちるにゃ。",
    question: "4/4の基本ビートで、キックを置くと安定しやすい場所は？",
    explanation: "1拍目と3拍目のキックは、拍の柱を作りやすい。ジャンルによって変える前の基準になる。",
    rule: "迷ったら、キックで1拍目の重心を作る。",
    choices: [
      { id: "a", label: "1拍目と3拍目", result: "正解。曲の足場がはっきりして、上物が乗りやすくなった。", correct: true, changes: { rhythm: 10, ear: 4 } },
      { id: "b", label: "毎回ランダムな場所", result: "意外性は出るが、土台が消えやすい。まず基準を作りたい。", correct: false, changes: { creativity: 3 } },
      { id: "c", label: "小節の最後だけ", result: "締めには使えるが、基本ビートの安定とは違う。", correct: false, changes: { rhythm: 3 } }
    ]
  },
  {
    id: "compose-12",
    title: "サビの音域",
    teacherLine: "サビは少し高くすると、開けた感じを作りやすいよ。",
    catLine: "急に高すぎると、ぼくは鳴くのをやめるにゃ。",
    question: "Aメロよりサビを印象的にしたい時、まず試しやすい方法は？",
    explanation: "サビで音域を少し上げると、感情の開放感が出やすい。ただし歌える範囲に収める。",
    rule: "サビは高く、でも歌える高さにする。",
    choices: [
      { id: "a", label: "サビの中心音を少し上げる", result: "正解。自然に開けた印象が生まれた。", correct: true, changes: { melody: 10, creativity: 5 } },
      { id: "b", label: "全て同じ音程で歌う", result: "統一感はあるが、盛り上がりが作りにくい。", correct: false, changes: { melody: 3 } },
      { id: "c", label: "出せない高音を連発する", result: "派手だが、歌えないメロディは実用性が落ちる。", correct: false, changes: { ear: 3 } }
    ]
  },
  {
    id: "compose-13",
    title: "コードの機能",
    teacherLine: "コードは名前より役割を見ると、曲が読みやすくなるよ。",
    catLine: "肩書きより仕事を見るにゃ。",
    question: "トニック・サブドミナント・ドミナントの考え方で、Vの主な役割は？",
    explanation: "Vはドミナント。Iへ戻りたい力を作り、展開の緊張感を支える。",
    rule: "Vは帰り道を作るコードとして使う。",
    choices: [
      { id: "a", label: "Iへ戻りたくなる緊張を作る", result: "正解。曲の進む力が見えるようになった。", correct: true, changes: { harmony: 10, ear: 5 } },
      { id: "b", label: "必ず曲を終わらせる", result: "終止に使えるが、Vだけで終わると未解決感が残る。", correct: false, changes: { harmony: 3 } },
      { id: "c", label: "リズムを速くする", result: "コード機能とテンポは別の要素。", correct: false, changes: { rhythm: 3 } }
    ]
  },
  {
    id: "compose-14",
    title: "転調の入口",
    teacherLine: "転調は、共通するコードを橋にすると自然につながるよ。",
    catLine: "知らない部屋にも廊下があると入りやすいにゃ。",
    question: "自然に転調したい時、橋として使いやすいものは？",
    explanation: "元のキーと次のキーの両方で意味を持つ共通コードを使うと、急すぎない転調にしやすい。",
    rule: "転調は、共通コードで橋をかける。",
    choices: [
      { id: "a", label: "共通コード", result: "正解。景色が変わっても流れが切れにくくなった。", correct: true, changes: { harmony: 12, creativity: 6 } },
      { id: "b", label: "関係ない効果音だけ", result: "演出にはなるが、和声の橋にはなりにくい。", correct: false, changes: { creativity: 3 } },
      { id: "c", label: "全パートを無音にするだけ", result: "切り替えには使えるが、自然な転調の説明には足りない。", correct: false, changes: { ear: 3 } }
    ]
  },
  {
    id: "compose-15",
    title: "メロディの空白",
    teacherLine: "良いメロディには、音だけでなく休符もあるよ。",
    catLine: "休む場所がない曲は、聞いてる方も息切れするにゃ。",
    question: "歌メロがずっと詰まって聞こえる時、まず試すと良いことは？",
    explanation: "休符を入れると、歌いやすさとフレーズの輪郭が出る。次の言葉も届きやすくなる。",
    rule: "メロディは音を足すだけでなく、休符で呼吸を作る。",
    choices: [
      { id: "a", label: "短い休符を入れて呼吸を作る", result: "正解。フレーズが聞き取りやすくなった。", correct: true, changes: { melody: 10, rhythm: 5 } },
      { id: "b", label: "さらに音数を倍にする", result: "勢いは出るが、詰まりは強くなりやすい。", correct: false, changes: { melody: 3 } },
      { id: "c", label: "コードを全部消す", result: "空間はできるが、歌メロの詰まりの直接解決とは限らない。", correct: false, changes: { harmony: 3 } }
    ]
  },
  {
    id: "compose-16",
    title: "ベロシティの表情",
    teacherLine: "打ち込みは、強弱をつけると急に生き物っぽくなるよ。",
    catLine: "全部全力で叩くと、机がかわいそうにゃ。",
    question: "打ち込みピアノが機械っぽい時、効果的な調整は？",
    explanation: "ベロシティに差をつけると、人が弾いたような揺れや表情が出やすい。",
    rule: "打ち込みは、音量の強弱で人間味を作る。",
    choices: [
      { id: "a", label: "音ごとのベロシティを少し変える", result: "正解。フレーズに自然な表情が出た。", correct: true, changes: { rhythm: 8, ear: 8 } },
      { id: "b", label: "全音を最大音量にする", result: "迫力は出るが、平坦で疲れやすい。", correct: false, changes: { ear: 3 } },
      { id: "c", label: "テンポを毎秒変える", result: "揺れすぎると曲の土台が崩れやすい。", correct: false, changes: { rhythm: 3 } }
    ]
  },
  {
    id: "compose-17",
    title: "音色の役割分担",
    teacherLine: "音色は、全員が主役だとぶつかるよ。",
    catLine: "全員が鳴くと、誰のごはん要求か分からないにゃ。",
    question: "アレンジがごちゃごちゃする時、まず考えるべきことは？",
    explanation: "主役、支え、隙間埋めを分けると、音数が多くても整理される。",
    rule: "音色には主役・支え・飾りの役割を持たせる。",
    choices: [
      { id: "a", label: "各パートの役割を分ける", result: "正解。何を聞かせたいかが前に出た。", correct: true, changes: { creativity: 8, ear: 8 } },
      { id: "b", label: "全パートを一番大きくする", result: "迫力より先に混雑が起きやすい。", correct: false, changes: { ear: 3 } },
      { id: "c", label: "全部同じ音色にする", result: "統一感は出るが、役割の違いは見えにくい。", correct: false, changes: { creativity: 3 } }
    ]
  },
  {
    id: "compose-18",
    title: "低域の整理",
    teacherLine: "低音は場所の取り合いが起きやすいよ。",
    catLine: "ベースとキックが押し合うと、毛布の奪い合いにゃ。",
    question: "キックとベースが濁って聞こえる時、まず見るべきポイントは？",
    explanation: "低域で同時に強く鳴る音が重なると濁りやすい。リズム、音域、音量の整理が効く。",
    rule: "低域は、キックとベースの居場所を分ける。",
    choices: [
      { id: "a", label: "低域でぶつかるタイミングと音域", result: "正解。曲の下がすっきりして、ノリが見えた。", correct: true, changes: { ear: 10, rhythm: 5 } },
      { id: "b", label: "高いシンバルの色だけ", result: "高域も大事だが、低域の濁りには直接届きにくい。", correct: false, changes: { ear: 3 } },
      { id: "c", label: "歌詞の文字数だけ", result: "歌詞とは別に、低音の配置を見る必要がある。", correct: false, changes: { creativity: 3 } }
    ]
  },
  {
    id: "compose-19",
    title: "フックの作り方",
    teacherLine: "覚えられる曲には、短く強い合図があることが多いよ。",
    catLine: "ぼくの鳴き声もフックにできるにゃ。",
    question: "曲を覚えてもらうためのフックとして有効なのは？",
    explanation: "短く印象的な音型や言葉を繰り返すと、聞き手の記憶に残りやすい。",
    rule: "フックは短く、繰り返せて、真似しやすくする。",
    choices: [
      { id: "a", label: "短い印象的なフレーズを繰り返す", result: "正解。曲の顔になる合図ができた。", correct: true, changes: { melody: 8, creativity: 8 } },
      { id: "b", label: "一度も同じ要素を出さない", result: "展開は豊かでも、覚える手がかりが減りやすい。", correct: false, changes: { creativity: 3 } },
      { id: "c", label: "全部の楽器を同時にソロにする", result: "情報量が多すぎて、フックが埋もれやすい。", correct: false, changes: { ear: 3 } }
    ]
  },
  {
    id: "compose-20",
    title: "歌詞とメロディ",
    teacherLine: "言葉のアクセントとメロディが合うと、自然に聞こえるよ。",
    catLine: "変なところで伸ばすと、猫語も伝わらないにゃ。",
    question: "日本語の歌詞が不自然に聞こえる時、確認したいことは？",
    explanation: "言葉のアクセントや切れ目とメロディの強拍が大きくズレると、不自然に聞こえやすい。",
    rule: "歌詞は、言葉のアクセントと強拍を合わせる。",
    choices: [
      { id: "a", label: "言葉のアクセントと強拍の位置", result: "正解。歌詞が耳に入りやすくなった。", correct: true, changes: { melody: 8, rhythm: 6 } },
      { id: "b", label: "文字のフォントだけ", result: "見た目は変わるが、聞こえ方の問題は残る。", correct: false, changes: { creativity: 3 } },
      { id: "c", label: "コード名を全部英語にする", result: "表記の話で、歌詞の自然さとは別。", correct: false, changes: { harmony: 3 } }
    ]
  }
];

const advancedTopics: Array<{
  title: string;
  teacherLine: string;
  catLine: string;
  question: string;
  correct: string;
  wrongA: string;
  wrongB: string;
  explanation: string;
  rule: string;
  stat: StatKey;
  subStat: StatKey;
}> = [
  { title: "テンションの使い方", teacherLine: "テンションは香りづけ。足すほど良いとは限らないよ。", catLine: "全部にかけると味が分からないにゃ。", question: "Cmaj7に9thを足す主な効果は？", correct: "広がりや浮遊感が出る", wrongA: "必ず転調する", wrongB: "テンポが倍になる", explanation: "9thはコードに広がりを足すが、メロディとぶつからない量で使う。", rule: "テンションは主役の音とぶつからないか確認する。", stat: "harmony", subStat: "ear" },
  { title: "セブンスの色", teacherLine: "7thはコードの表情を一段濃くするよ。", catLine: "普通のごはんにだしが入る感じにゃ。", question: "G7がCへ進みたく聞こえる理由は？", correct: "BとFがC/Eへ解決したがる", wrongA: "G7は必ず暗いから", wrongB: "Cの音が入っているから", explanation: "G7のBとFには、CとEへ向かう強い解決感がある。", rule: "ドミナント7thは解決先のIとセットで考える。", stat: "harmony", subStat: "ear" },
  { title: "トップノート", teacherLine: "コードの一番上の音は耳に残りやすいよ。", catLine: "一番上の棚のごはんも目立つにゃ。", question: "同じコード進行の印象を変えたい時、上の音でできる工夫は？", correct: "トップノートを線でつなげる", wrongA: "全部ランダムにする", wrongB: "上の音を必ず消す", explanation: "トップノートを滑らかに動かすと、コード進行にメロディ性が生まれる。", rule: "コードは一番上の音の流れも聴く。", stat: "harmony", subStat: "melody" },
  { title: "強拍の言葉", teacherLine: "強い言葉は強い拍に置くと伝わりやすいよ。", catLine: "ごはんの『ご』を弱く言うと伝わらないにゃ。", question: "歌詞の大事な単語を聞かせたい時、置きやすい場所は？", correct: "強拍や長く伸ばす音", wrongA: "聞こえにくい裏拍だけ", wrongB: "全部早口で詰める", explanation: "強拍や長い音に大事な言葉を置くと、意味が届きやすい。", rule: "大事な言葉は強拍か長い音に置く。", stat: "rhythm", subStat: "melody" },
  { title: "Aメロの役割", teacherLine: "Aメロは物語の入口を作る場所だよ。", catLine: "いきなり全開だと昼寝から飛び起きるにゃ。", question: "サビを大きく感じさせたい時、Aメロで有効なのは？", correct: "少し抑えて余白を作る", wrongA: "最初から全部最大にする", wrongB: "Aメロだけで完結させる", explanation: "Aメロを抑えると、サビで音域や音数を増やした時の差が出る。", rule: "盛り上げたいなら手前に余白を作る。", stat: "creativity", subStat: "melody" },
  { title: "Bメロの橋", teacherLine: "BメロはAメロとサビをつなぐ坂道だよ。", catLine: "坂道なしでジャンプすると着地が怖いにゃ。", question: "Bメロでサビへの期待を作る方法は？", correct: "緊張感や密度を少し上げる", wrongA: "急に曲を終わらせる", wrongB: "Aメロと完全に同じにする", explanation: "音域、コードの緊張、リズム密度を上げるとサビへの坂道になる。", rule: "Bメロはサビに向けて熱を上げる。", stat: "harmony", subStat: "rhythm" },
  { title: "イントロの約束", teacherLine: "イントロは曲の世界に入る最初の合図だよ。", catLine: "玄関で曲の匂いを出すにゃ。", question: "イントロで効果的な作り方は？", correct: "フックの一部を先に見せる", wrongA: "曲と無関係な長い音を置く", wrongB: "必ず無音にする", explanation: "サビやフックの一部を先に見せると、後で出た時に覚えやすい。", rule: "イントロは曲の顔を少しだけ先出しする。", stat: "melody", subStat: "creativity" },
  { title: "アウトロの余韻", teacherLine: "終わり方で聴いた後の気分が変わるよ。", catLine: "急に毛布を取られると余韻がないにゃ。", question: "余韻を残して終わりたい時に使いやすい方法は？", correct: "音数を減らして最後を伸ばす", wrongA: "最後だけ全楽器を急に増やす", wrongB: "解決しないまま必ず切る", explanation: "最後のコードやフレーズを少し伸ばし、音数を減らすと余韻が作れる。", rule: "終わりは音を足すより引く。", stat: "creativity", subStat: "ear" },
  { title: "シンコペーション", teacherLine: "拍の手前に音を出すと前に引っ張る感じが作れるよ。", catLine: "ごはん時間の一歩前で待つ感じにゃ。", question: "シンコペーションの主な効果は？", correct: "前へ進む推進力が出る", wrongA: "必ず曲が遅くなる", wrongB: "コードがメジャーになる", explanation: "強拍の前にアクセントを置くことで推進力や跳ねる感じが出る。", rule: "前に進めたい時は強拍の少し前を使う。", stat: "rhythm", subStat: "creativity" },
  { title: "16分の細かさ", teacherLine: "細かいリズムは使いすぎると疲れやすいよ。", catLine: "小走りし続けると肉球が熱いにゃ。", question: "16分音符を多用する時に気をつけることは？", correct: "休みや長い音で抜けを作る", wrongA: "全小節を16分で埋める", wrongB: "必ずコードを消す", explanation: "細かい音は勢いを出すが、休みがないと情報過多になる。", rule: "細かいリズムには休みと長い音を混ぜる。", stat: "rhythm", subStat: "melody" },
  { title: "モチーフ展開", teacherLine: "短い素材を育てると曲にまとまりが出るよ。", catLine: "小さな鳴き声も育てればサビになるにゃ。", question: "短いモチーフを展開する方法は？", correct: "一部を残して一部を変える", wrongA: "毎回完全に別物にする", wrongB: "一切変化させない", explanation: "リズムか音程の一部を残すと、統一と変化を両立できる。", rule: "モチーフは何か一つ残して何か一つ変える。", stat: "melody", subStat: "creativity" },
  { title: "コールアンドレスポンス", teacherLine: "問いかけと返事を作るとメロディが会話になるよ。", catLine: "にゃー、にゃ？ みたいなやつにゃ。", question: "コールアンドレスポンスの良さは？", correct: "フレーズが会話のように聞こえる", wrongA: "必ず無伴奏になる", wrongB: "全パートを同時に止める", explanation: "前半の問いに後半が答える形になり、流れを追いやすい。", rule: "メロディに会話を作ると次を聴きたくなる。", stat: "melody", subStat: "ear" },
  { title: "楽器の音域", teacherLine: "楽器には得意な高さがあるよ。", catLine: "ぼくも低すぎる声は出ないにゃ。", question: "楽器パートが不自然な時、確認したいことは？", correct: "楽器の自然な音域と奏法", wrongA: "画面上の色だけ", wrongB: "コード名の文字数", explanation: "楽器ごとの自然な音域や奏法を外れると違和感が出る。", rule: "楽器を書く時は自然に出せる音域を見る。", stat: "ear", subStat: "creativity" },
  { title: "パンニング", teacherLine: "左右の配置で音の見通しが変わるよ。", catLine: "左右どっちから呼ばれたか分かるにゃ。", question: "複数の楽器が中央で混む時、試しやすい処理は？", correct: "伴奏や装飾を左右に配置する", wrongA: "全て完全に中央へ重ねる", wrongB: "全部無音にする", explanation: "主役を中央に残し、伴奏や装飾を左右に振ると分離しやすい。", rule: "主役は中央、飾りは左右で場所を分ける。", stat: "ear", subStat: "creativity" },
  { title: "リバーブの距離", teacherLine: "リバーブは音を遠くにも近くにもできるよ。", catLine: "お風呂場で鳴くとすごいにゃ。", question: "ボーカルを近く聞かせたい時、リバーブで注意することは？", correct: "量や長さを控えめにする", wrongA: "最大量で深くかける", wrongB: "低音を全部上げる", explanation: "リバーブを深くしすぎると音が奥に下がりやすい。", rule: "近く聞かせたい主役にはリバーブをかけすぎない。", stat: "ear", subStat: "creativity" },
  { title: "ディレイの返事", teacherLine: "ディレイは音の返事を作る道具だよ。", catLine: "にゃー、にゃー、にゃー……にゃ。", question: "歌の隙間を埋めたい時、ディレイで有効なのは？", correct: "フレーズ終わりの隙間に返す", wrongA: "全ての言葉に大音量で返す", wrongB: "テンポと無関係に鳴らす", explanation: "フレーズ終わりに短く返るディレイは、歌を邪魔せず空間を埋める。", rule: "ディレイは歌っていない隙間に返す。", stat: "ear", subStat: "rhythm" },
  { title: "EQの引き算", teacherLine: "音作りは足すより引く方が効くことも多いよ。", catLine: "部屋を片付けると毛布が見つかるにゃ。", question: "音がこもって聞こえる時、EQでまず試しやすいのは？", correct: "不要な低中域を少し削る", wrongA: "全帯域を最大に上げる", wrongB: "テンポを速くする", explanation: "不要な低中域を少し削ると、主役の輪郭が見えやすくなる。", rule: "こもりは足す前に不要な帯域を少し引く。", stat: "ear", subStat: "harmony" },
  { title: "コンプの目的", teacherLine: "コンプは音量差を整える道具だよ。", catLine: "声が大きすぎる時と小さすぎる時をならすにゃ。", question: "ボーカルの音量が言葉ごとに揺れる時、使いやすい処理は？", correct: "コンプで音量差をならす", wrongA: "左右を毎秒入れ替える", wrongB: "コード進行を消す", explanation: "コンプレッサーで音量差をならすと、言葉が安定して前に出る。", rule: "コンプは音量差を整えて聞き取りやすくする。", stat: "ear", subStat: "rhythm" },
  { title: "ラウドネスの罠", teacherLine: "大きくするほど良い、とは限らないよ。", catLine: "大声で鳴き続けると怒られるにゃ。", question: "マスター音量を上げすぎた時に起きやすい問題は？", correct: "歪みや聴き疲れが起きる", wrongA: "必ずメロディが良くなる", wrongB: "キーが自動で変わる", explanation: "過度な音圧は歪みや疲れやすさにつながり、ダイナミクスも潰れやすい。", rule: "大きさより歪みと疲れにくさを確認する。", stat: "ear", subStat: "creativity" },
  { title: "リファレンス", teacherLine: "迷ったら近い曲と比べると判断しやすいよ。", catLine: "先生の弁当と比べるとごはん量が分かるにゃ。", question: "ミックスやアレンジで参考曲を使う目的は？", correct: "音量や質感の基準を作る", wrongA: "丸ごと同じにするため", wrongB: "曲名だけ借りるため", explanation: "音量バランスやボーカルの距離などの基準を耳で確認できる。", rule: "参考曲は真似ではなく基準作りに使う。", stat: "ear", subStat: "creativity" },
  { title: "耳の休憩", teacherLine: "長時間作るほど耳は慣れて判断が鈍るよ。", catLine: "ぼくは常に休憩のプロにゃ。", question: "ミックス判断が分からなくなった時に有効なのは？", correct: "休憩して小音量で聴き直す", wrongA: "音量をさらに上げ続ける", wrongB: "全トラックを削除する", explanation: "耳を休めると音量や帯域の判断が戻りやすい。", rule: "迷った耳は一度休ませて小音量で戻る。", stat: "ear", subStat: "creativity" },
  { title: "仮歌の価値", teacherLine: "仮でも声に出すとメロディの無理が見えるよ。", catLine: "歌えないメロは猫でも分かるにゃ。", question: "歌ものを作る時、仮歌を入れる意味は？", correct: "息継ぎや音域を確認できる", wrongA: "コードを不要にするため", wrongB: "歌詞を読めなくするため", explanation: "息継ぎ、音域、言葉の乗り方を確認できる。", rule: "歌ものは仮歌で歌えるか確認する。", stat: "melody", subStat: "ear" },
  { title: "キー選び", teacherLine: "キーは高さだけでなく歌いやすさを決めるよ。", catLine: "高すぎると毛が逆立つにゃ。", question: "歌い手に合わせてキーを決める時、大事なのは？", correct: "サビの最高音が無理なく出るか", wrongA: "黒鍵が多いかだけ", wrongB: "曲名の長さ", explanation: "最高音と最低音が無理なく出せるか、サビの大事な音が気持ちよく出るかを見る。", rule: "キーはサビの最高音が気持ちよく出る場所にする。", stat: "melody", subStat: "ear" },
  { title: "メジャーとマイナー", teacherLine: "同じ音でも帰る場所が違うと世界が変わるよ。", catLine: "同じ道でも帰る家が違うにゃ。", question: "CメジャーとAマイナーの関係として正しいのは？", correct: "同じ音を使うが中心音が違う", wrongA: "完全に同じ曲になる", wrongB: "Aマイナーには白鍵がない", explanation: "どちらも同じ白鍵を使う平行調だが、中心音と終止感が違う。", rule: "同じ音でも中心音が変わると世界が変わる。", stat: "harmony", subStat: "melody" },
  { title: "モードの雰囲気", teacherLine: "モードは同じ音でも景色を変える道具だよ。", catLine: "同じ部屋でも照明で違って見えるにゃ。", question: "ドリアンらしさを出す時、特徴的な音は？", correct: "長6度", wrongA: "全部の音を半音上げる", wrongB: "必ず音を一つだけにする", explanation: "ドリアンは短調っぽさを持ちながら長6度で少し明るい浮遊感が出る。", rule: "モードは特徴音を一つ意識すると雰囲気が出る。", stat: "melody", subStat: "harmony" },
  { title: "ブルーノート", teacherLine: "少し濁った音が気持ちよさを作ることもあるよ。", catLine: "きれいすぎない鳴き声も味にゃ。", question: "ブルーノートの使い方として自然なのは？", correct: "一瞬混ぜて解決する", wrongA: "常に全音を外し続ける", wrongB: "リズムを消す", explanation: "短3度や減5度などを一瞬混ぜるとブルース感や粘りが出る。", rule: "外れた音は短く使って解決すると味になる。", stat: "melody", subStat: "ear" },
  { title: "サブベース", teacherLine: "低すぎる音は聴く環境で消えることもあるよ。", catLine: "小さいスピーカーだと低い鳴き声は迷子にゃ。", question: "サブベースを作る時に確認したいことは？", correct: "小さいスピーカーでも存在が分かるか", wrongA: "人に聞こえない低さだけにする", wrongB: "高音を全部消す", explanation: "小さいスピーカーでは超低域が出にくく、倍音で存在感を補うことがある。", rule: "低音は大きいスピーカー以外でも存在が分かるか確認する。", stat: "ear", subStat: "harmony" },
  { title: "ボイスリーディング", teacherLine: "コードの中の音を近くへ動かすと自然につながるよ。", catLine: "大ジャンプより隣の座布団に移る方が楽にゃ。", question: "コードチェンジを滑らかにしたい時、意識することは？", correct: "共通音を残し、近い音へ動かす", wrongA: "全ての音を毎回遠くへ飛ばす", wrongB: "低音だけ無視する", explanation: "各声部を近い音へ動かすと、コード同士がなめらかにつながる。", rule: "コードは共通音を残して近い音へ動かす。", stat: "harmony", subStat: "ear" },
  { title: "締め切りと完成", teacherLine: "完成させる力も作曲力の一部だよ。", catLine: "永遠に直すと永遠に出せないにゃ。", question: "曲が完成しない時に有効なルールは？", correct: "締め切りと直す回数を決める", wrongA: "永遠に新しい音色を探す", wrongB: "タイトルだけ何度も変える", explanation: "締め切りや直す回数を決めると、判断が進みやすい。", rule: "完成しない曲には締め切りと直す回数を決める。", stat: "creativity", subStat: "ear" },
  { title: "公開後の耳", teacherLine: "公開してから次の曲の耳が育つよ。", catLine: "出してから分かること、あるにゃ。", question: "曲を公開した後、次に活かす姿勢として良いのは？", correct: "繰り返し出る反応を次に活かす", wrongA: "一つの批判で全部やめる", wrongB: "反応を一切見ず毎回同じ失敗をする", explanation: "反応を全部鵜呑みにせず、繰り返し出る意見を改善材料にする。", rule: "反応は全部ではなく、繰り返し出るものを次に活かす。", stat: "creativity", subStat: "ear" }
];

const advancedStages: Stage[] = advancedTopics.map((topic, index) => ({
  id: `compose-${String(index + 21).padStart(2, "0")}`,
  title: topic.title,
  teacherLine: topic.teacherLine,
  catLine: topic.catLine,
  question: topic.question,
  explanation: topic.explanation,
  rule: topic.rule,
  choices: [
    { id: "a", label: topic.correct, result: `正解。${topic.rule}`, correct: true, changes: { [topic.stat]: 9, [topic.subStat]: 5 } },
    { id: "b", label: topic.wrongA, result: `惜しい。${topic.explanation}`, correct: false, changes: { [topic.stat]: 3 } },
    { id: "c", label: topic.wrongB, result: `方向が違う。${topic.rule}`, correct: false, changes: { [topic.subStat]: 3 } }
  ]
}));

const allStages = [...stages, ...extraStages, ...advancedStages];

type CompositionPetKey = "tempoDog" | "chordBird" | "mixRabbit" | "lyricFox" | "bassTurtle" | "sparkMouse";

type CompositionPet = {
  key: CompositionPetKey;
  name: string;
  icon: string;
  description: string;
  bonus: Partial<Record<StatKey, number>>;
};

const compositionPets: CompositionPet[] = [
  { key: "tempoDog", name: "テンポ犬", icon: "BPM", description: "リズム判断後にリズムを少し回復。", bonus: { rhythm: 3 } },
  { key: "chordBird", name: "コード鳥", icon: "IV", description: "コード問題のあとにコード理解を補助。", bonus: { harmony: 3 } },
  { key: "mixRabbit", name: "ミックス兎", icon: "EQ", description: "耳の判断を少し底上げ。", bonus: { ear: 3 } },
  { key: "lyricFox", name: "歌詞狐", icon: "詞", description: "メロディと言葉の扱いを補助。", bonus: { melody: 2, creativity: 1 } },
  { key: "bassTurtle", name: "低音亀", icon: "BASS", description: "低域と土台の判断を支える。", bonus: { harmony: 1, rhythm: 2 } },
  { key: "sparkMouse", name: "ひらめき鼠", icon: "IDEA", description: "発想の伸びを少し助ける。", bonus: { creativity: 3 } }
];

function clamp(value: number) {
  return Math.max(0, Math.min(100, value));
}

function CompositionPage() {
  const [compositionMode, setCompositionMode] = useState<CompositionMode>("menu");
  const [sugorokuFighter, setSugorokuFighter] = useState<FighterKey>("teacher");
  const [sugorokuPets, setSugorokuPets] = useState<CompositionPetKey[]>(["tempoDog", "chordBird", "mixRabbit"]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<Choice | null>(null);
  const [score, setScore] = useState(0);
  const [teacherHp, setTeacherHp] = useState(100);
  const [catHp, setCatHp] = useState(100);
  const [catEntered, setCatEntered] = useState(false);
  const [enemyIndex, setEnemyIndex] = useState(0);
  const [enemyHp, setEnemyHp] = useState(enemies[0].hp);
  const [lastHit, setLastHit] = useState(0);
  const [stats, setStats] = useState<Record<StatKey, number>>({
    melody: 35,
    harmony: 35,
    rhythm: 35,
    ear: 35,
    creativity: 35
  });
  const battleHistory = useRef<Record<number, BattleSnapshot>>({});
  const finished = index >= allStages.length;
  const stage = allStages[Math.min(index, allStages.length - 1)];
  const enemy = enemies[enemyIndex % enemies.length];
  const activeFighter = teacherHp > 0 || !catEntered ? "teacher" : "cat";
  const enemyDefeated = selected && enemyHp <= 0;
  const teacherKnockedOut = Boolean(selected && !selected.correct && teacherHp <= 0 && !catEntered);
  const gameOver = catHp <= 0;
  const beforeAnswer = battleHistory.current[index - 1];
  const receivedDamage = selected && !selected.correct
    ? Math.max(0, activeFighter === "teacher"
      ? (beforeAnswer?.teacherHp ?? 100) - teacherHp
      : (beforeAnswer?.catHp ?? 100) - catHp)
    : 0;

  function choose(choice: Choice) {
    if (selected) return;
    setSelected(choice);
    setStats((current) =>
      (Object.keys(current) as StatKey[]).reduce((next, key) => {
        next[key] = clamp(current[key] + (choice.changes[key] ?? 0));
        return next;
      }, {} as Record<StatKey, number>)
    );
    const hit = choice.correct ? 45 : 0;
    setLastHit(hit);
    if (choice.correct) {
      setEnemyHp((current) => Math.max(0, current - hit));
      setScore((current) => current + 1);
    }
    if (!choice.correct) {
      if (teacherHp > 0 && !catEntered) {
        setTeacherHp((current) => Math.max(0, current - 34));
      } else {
        setCatHp((current) => Math.max(0, current - 28));
      }
    }
  }

  function snapshot(): BattleSnapshot {
    return { selected, score, teacherHp, catHp, catEntered, enemyIndex, enemyHp, lastHit, stats };
  }

  function restore(targetIndex: number, saved: BattleSnapshot) {
    setIndex(targetIndex);
    setSelected(saved.selected);
    setScore(saved.score);
    setTeacherHp(saved.teacherHp);
    setCatHp(saved.catHp);
    setCatEntered(saved.catEntered);
    setEnemyIndex(saved.enemyIndex);
    setEnemyHp(saved.enemyHp);
    setLastHit(saved.lastHit);
    setStats(saved.stats);
  }

  function previous() {
    if (index <= 0 || !battleHistory.current[index - 1]) return;
    battleHistory.current[index] = snapshot();
    restore(index - 1, battleHistory.current[index - 1]);
  }

  function next(enterCat = false) {
    if (!selected || finished || gameOver) return;
    battleHistory.current[index] = snapshot();
    const saved = battleHistory.current[index + 1];
    // Revisit the original result: never award points or apply damage twice.
    if (saved) { restore(index + 1, saved); return; }
    if (enemyHp <= 0) {
      const nextEnemyIndex = enemyIndex + 1;
      setEnemyIndex(nextEnemyIndex);
      setEnemyHp(enemies[nextEnemyIndex % enemies.length].hp);
    }
    if (enterCat) setCatEntered(true);
    setSelected(null);
    setLastHit(0);
    setIndex((current) => current + 1);
  }

  function enterCatAndNext() {
    next(true);
  }

  function restart() {
    battleHistory.current = {};
    setIndex(0);
    setSelected(null);
    setScore(0);
    setTeacherHp(100);
    setCatHp(100);
    setCatEntered(false);
    setEnemyIndex(0);
    setEnemyHp(enemies[0].hp);
    setLastHit(0);
    setStats({ melody: 35, harmony: 35, rhythm: 35, ear: 35, creativity: 35 });
  }

  if (compositionMode === "menu") {
    return (
      <CompositionModeMenu
        selectedFighter={sugorokuFighter}
        selectedPets={sugorokuPets}
        setSelectedFighter={setSugorokuFighter}
        setSelectedPets={setSugorokuPets}
        startBattle={() => setCompositionMode("battle")}
        startSugoroku={() => setCompositionMode("sugoroku")}
      />
    );
  }

  if (compositionMode === "sugoroku") {
    return <CompositionSugorokuMode onMenu={() => setCompositionMode("menu")} pets={sugorokuPets} player={sugorokuFighter} />;
  }

  if (gameOver) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-5">
        <section className="rounded-lg border border-ember/40 bg-panel/90 p-5 shadow-glow">
          <p className="text-xs font-black text-ember">GAME OVER</p>
          <h1 className="mt-2 text-3xl font-black text-stone-50">作曲ネコが力尽きた</h1>
          <p className="mt-3 text-sm font-bold leading-7 text-stone-300">
            敵の攻撃を受け続け、作曲ネコのHPが0になりました。判断ルールを見直して、もう一度挑戦しよう。
          </p>
          <Stats stats={stats} />
          <div className="mt-5 flex flex-wrap gap-3">
            <button className="rounded-lg border border-white/10 px-5 py-3 font-black text-stone-100 disabled:opacity-40" disabled={index === 0} onClick={previous} type="button">前の問題へ</button>
            <button className="rounded-lg bg-ember px-5 py-3 font-black text-white" onClick={restart} type="button">もう一度バトル</button>
            <button className="rounded-lg border border-white/10 bg-white/5 px-5 py-3 font-black text-stone-100" onClick={() => setCompositionMode("menu")} type="button">モード選択へ</button>
          </div>
        </section>
      </main>
    );
  }

  if (finished) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-5">
        <section className="rounded-lg border border-signal/25 bg-panel/90 p-5 shadow-glow">
          <p className="text-xs font-black text-signal">COMPOSITION CLEAR</p>
          <h1 className="mt-2 text-3xl font-black text-stone-50">作曲クエスト完了</h1>
          <p className="mt-3 text-stone-300">{allStages.length}問中{score}問正解。作曲の判断ルールが増えました。</p>
          <Stats stats={stats} />
          <button className="mt-5 mr-3 rounded-lg border border-white/10 px-5 py-3 font-black text-stone-100" onClick={previous} type="button">前の問題へ</button>
          <button className="mt-5 rounded-lg bg-ember px-5 py-3 font-black text-white" onClick={restart} type="button">
            もう一度プレイ
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-5">
      <section className="mb-4 flex items-center justify-between rounded-lg border border-white/10 bg-panel/90 p-4">
        <div>
          <p className="text-xs font-black text-signal">MUSIC BATTLE QUEST</p>
          <h1 className="mt-1 text-xl font-black text-stone-50">作曲クエスト</h1>
        </div>
        <button className="rounded border border-ember/30 bg-ember/10 px-3 py-1 text-xs font-black text-ember" onClick={() => setCompositionMode("menu")} type="button">
          モード選択へ
        </button>
      </section>
      <section className="overflow-hidden rounded-lg border border-white/10 bg-panel/90 shadow-glow">
        <div className="grid lg:grid-cols-[360px_minmax(0,1fr)]">
          <aside className="border-b border-white/10 bg-black/20 p-4 lg:border-b-0 lg:border-r">
            <CompositionBattle activeFighter={activeFighter} catHp={catHp} enemy={enemy} enemyDefeated={Boolean(enemyDefeated)} enemyHp={enemyHp} selected={selected} teacherHp={teacherHp} />
            <Dialogue speaker="作曲先生" text={stage.teacherLine} tone="teacher" />
            <Dialogue speaker="作曲ネコ" text={stage.catLine} tone="cat" />
            <section className="mt-4 grid grid-cols-2 gap-3">
              <FighterStatus active={activeFighter === "teacher"} hp={teacherHp} label="作曲先生" />
              <FighterStatus active={activeFighter === "cat"} hp={catHp} label="作曲ネコ" />
            </section>
            <div className="mt-4 rounded-lg border border-white/10 bg-black/24 p-3">
              <div className="flex justify-between text-xs font-bold text-stone-400">
                <span>LESSON</span>
                <span>{index + 1} / {allStages.length}</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded bg-white/10">
                <div className="h-full rounded bg-gradient-to-r from-signal to-warning" style={{ width: `${((index + 1) / allStages.length) * 100}%` }} />
              </div>
            </div>
          </aside>

          <div className="p-5">
            <p className="text-xs font-black text-ember">COMPOSITION QUEST</p>
            <h1 className="mt-2 text-3xl font-black text-stone-50">{stage.title}</h1>
            <section className="mt-4 rounded-lg border border-ember/25 bg-ember/10 p-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-black text-ember">BATTLE</p>
                  <p className="mt-1 font-black text-stone-50">{enemy.name}</p>
                  <p className="mt-1 text-sm font-bold leading-6 text-stone-300">弱点: {enemy.weakPoint}</p>
                  <p className="mt-1 text-xs font-bold text-stone-400">同じ敵を2〜3回攻撃すると倒せる</p>
                </div>
                <span className="shrink-0 rounded border border-white/10 bg-black/30 px-2 py-1 text-xs font-black text-stone-200">HP {enemyHp}</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded bg-black/35">
                <div className="h-full rounded bg-gradient-to-r from-ember to-warning transition-all duration-500" style={{ width: `${(enemyHp / enemy.hp) * 100}%` }} />
              </div>
            </section>
            <p className="mt-4 rounded-lg border border-white/10 bg-white/[0.04] p-4 text-lg font-black leading-8 text-stone-50">{stage.question}</p>
            {selected && (
              <section aria-live="polite" className={`mt-4 rounded-lg border p-4 shadow-glow ${selected.correct ? "border-signal/45 bg-signal/10" : "border-ember/45 bg-ember/10"}`}>
                <p className={`text-xs font-black ${selected.correct ? "text-signal" : "text-ember"}`}>{enemyDefeated ? "撃破！いい耳！" : selected.correct ? "命中！あと少し！" : "敵の反撃！"}</p>
                <p className="mt-2 leading-7 text-stone-200">
                  {selected.result} {selected.correct ? `${enemy.name}に${lastHit}ダメージ。` : `${enemy.name}の反撃で、${fighterLabels[activeFighter]}が${receivedDamage}ダメージを受けた。`}
                  {teacherKnockedOut ? " 作曲先生が力尽きてしまった。ここからは作曲ネコが前に出る。" : ""}
                </p>
                {teacherKnockedOut && (
                  <div className="mt-4 rounded border border-ember/35 bg-ember/10 p-3">
                    <p className="text-xs font-black text-ember">交代イベント</p>
                    <p className="mt-1 text-sm font-bold leading-6 text-stone-100">作曲先生は休憩へ。作曲ネコがヘッドホンを直して、次の小節から前線に出る。</p>
                  </div>
                )}
                <div className="mt-4 rounded border border-signal/25 bg-signal/10 p-3">
                  <p className="text-xs font-black text-signal">作曲ルール</p>
                  <p className="mt-1 font-bold text-stone-50">{stage.rule}</p>
                  <p className="mt-2 text-sm leading-6 text-stone-300">{stage.explanation}</p>
                </div>
              </section>
            )}
            <div className="mt-4 grid gap-3">
              {stage.choices.map((choice) => {
                const picked = selected?.id === choice.id;
                const tone = selected && choice.correct ? "border-signal bg-signal/10" : picked ? "border-ember bg-ember/10" : "border-white/10 bg-white/[0.05] hover:border-signal/45";
                return (
                  <button className={`rounded-lg border p-4 text-left transition active:scale-[0.99] ${tone}`} disabled={Boolean(selected)} key={choice.id} onClick={() => choose(choice)} type="button">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-base font-black text-stone-50">{choice.label}</p>
                      {selected && choice.correct && <span className="shrink-0 rounded border border-signal/40 bg-signal/15 px-2 py-1 text-[11px] font-black text-signal">正解</span>}
                      {picked && !choice.correct && <span className="shrink-0 rounded border border-ember/40 bg-ember/15 px-2 py-1 text-[11px] font-black text-ember">選択</span>}
                    </div>
                  </button>
                );
              })}
            </div>
            <nav aria-label="バトルの問題移動" className="mt-4 flex flex-wrap gap-3">
              <button className="rounded-lg border border-white/10 bg-white/5 px-5 py-3 font-black text-stone-100 disabled:opacity-40" disabled={index === 0} onClick={previous} type="button">前の問題へ</button>
              <button className="rounded-lg bg-ember px-5 py-3 font-black text-white disabled:opacity-40" disabled={!selected} onClick={teacherKnockedOut ? enterCatAndNext : () => next()} type="button">
                {teacherKnockedOut ? "作曲ネコで次の問題へ" : index === allStages.length - 1 ? "結果を見る" : "次の問題へ"}
              </button>
            </nav>
            {!selected && <p className="mt-2 text-xs text-stone-400">回答すると次の問題へ進めます。</p>}
            <Stats stats={stats} />
          </div>
        </div>
      </section>
      <QuestMiniPanel label="バトルの状況" mobileOnly>
        <CompositionBattle activeFighter={activeFighter} catHp={catHp} compact enemy={enemy} enemyDefeated={Boolean(enemyDefeated)} enemyHp={enemyHp} selected={selected} teacherHp={teacherHp} />
      </QuestMiniPanel>
    </main>
  );
}

function CompositionModeMenu({
  selectedFighter,
  selectedPets,
  setSelectedFighter,
  setSelectedPets,
  startBattle,
  startSugoroku
}: {
  selectedFighter: FighterKey;
  selectedPets: CompositionPetKey[];
  setSelectedFighter: (fighter: FighterKey) => void;
  setSelectedPets: (pets: CompositionPetKey[]) => void;
  startBattle: () => void;
  startSugoroku: () => void;
}) {
  const rival = selectedFighter === "teacher" ? "cat" : "teacher";
  function togglePet(petKey: CompositionPetKey) {
    if (selectedPets.includes(petKey)) {
      setSelectedPets(selectedPets.filter((key) => key !== petKey));
      return;
    }
    if (selectedPets.length >= 3) return;
    setSelectedPets([...selectedPets, petKey]);
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-5">
      <section className="rounded-lg border border-white/10 bg-panel/90 p-5 shadow-glow">
        <p className="text-xs font-black text-signal">MUSIC BATTLE QUEST</p>
        <h1 className="mt-2 text-3xl font-black text-stone-50">作曲クエスト</h1>
        <p className="mt-3 max-w-2xl text-sm font-bold leading-7 text-stone-300">
          コード、スケール、メロディ、リズムの判断を、バトルかすごろくで学ぶ独立ゲーム。
        </p>
      </section>

      <section className="mt-4 grid gap-4 lg:grid-cols-[1fr_1fr]">
        <button className="quest-battle-card rounded-lg border border-ember/35 bg-ember/10 p-5 text-left shadow-glow transition hover:border-ember active:scale-[0.99]" onClick={startBattle} type="button">
          <span className="quest-card-art" aria-hidden="true">
            <span className="quest-card-note">♪</span>
            <img className="quest-card-teacher" src={`${import.meta.env.BASE_URL}quest-assets/composition-teacher-cut.png`} alt="" />
            <img className="quest-card-cat" src={`${import.meta.env.BASE_URL}quest-assets/composition-cat-cut.png`} alt="" />
            <span className="quest-card-vs">VS</span>
            <img className="quest-card-enemy" src={`${import.meta.env.BASE_URL}quest-assets/battle/slime-round.png`} alt="" />
            <span className="quest-card-note quest-card-note-right">♫</span>
          </span>
          <p className="text-xs font-black text-ember">MODE 01</p>
          <h2 className="mt-2 text-2xl font-black text-stone-50">作曲バトル</h2>
          <p className="mt-2 text-sm font-bold leading-6 text-stone-300">問題に答えて敵へ攻撃。先生が力尽きたら、作曲ネコが前線に出る。</p>
          <span className="quest-card-start">バトルを始める <span aria-hidden="true">→</span></span>
        </button>
        <div className="rounded-lg border border-signal/30 bg-signal/10 p-5 shadow-glow">
          <p className="text-xs font-black text-signal">MODE 02</p>
          <h2 className="mt-2 text-2xl font-black text-stone-50">作曲すごろく</h2>
          <p className="mt-2 text-sm font-bold leading-6 text-stone-300">選んだキャラで盤面を進み、止まったマスで作曲判断イベントが発生。</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <CharacterPickCard fighter="teacher" selected={selectedFighter === "teacher"} setSelected={setSelectedFighter} />
            <CharacterPickCard fighter="cat" selected={selectedFighter === "cat"} setSelected={setSelectedFighter} />
          </div>
          <div className="mt-4 rounded border border-white/10 bg-black/24 p-3 text-sm font-bold text-stone-300">
            プレイヤー: <span className="text-signal">{fighterLabels[selectedFighter]}</span> / ライバル: <span className="text-ember">{fighterLabels[rival]}</span>
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-black text-signal">旅の仲間 3体まで</p>
              <p className="text-xs font-bold text-stone-400">{selectedPets.length} / 3</p>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {compositionPets.map((pet) => (
                <button
                  className={`rounded-lg border p-3 text-left transition active:scale-[0.99] ${selectedPets.includes(pet.key) ? "border-signal bg-signal/15" : "border-white/10 bg-black/20 hover:border-signal/40"} ${!selectedPets.includes(pet.key) && selectedPets.length >= 3 ? "opacity-45" : ""}`}
                  disabled={!selectedPets.includes(pet.key) && selectedPets.length >= 3}
                  key={pet.key}
                  onClick={() => togglePet(pet.key)}
                  type="button"
                >
                  <div className="flex items-start gap-2">
                    <span className="grid h-9 w-11 shrink-0 place-items-center rounded border border-white/10 bg-black/30 text-[10px] font-black text-warning">{pet.icon}</span>
                    <span>
                      <span className="block text-sm font-black text-stone-50">{pet.name}</span>
                      <span className="mt-1 block text-xs font-bold leading-5 text-stone-400">{pet.description}</span>
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
          <button className="mt-4 w-full rounded-lg bg-signal px-5 py-3 font-black text-black" onClick={startSugoroku} type="button">
            作曲すごろくを始める
          </button>
        </div>
      </section>
    </main>
  );
}

function CharacterPickCard({ fighter, selected, setSelected }: { fighter: FighterKey; selected: boolean; setSelected: (fighter: FighterKey) => void }) {
  return (
    <button
      className={`rounded-lg border p-3 text-left transition active:scale-[0.99] ${selected ? "border-signal bg-signal/15" : "border-white/10 bg-black/20 hover:border-signal/40"}`}
      onClick={() => setSelected(fighter)}
      type="button"
    >
      <div className="flex items-center gap-3">
        <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-lg border border-white/10 bg-black/25">
          <img alt="" className="h-full w-full object-contain" src={fighter === "teacher" ? `${import.meta.env.BASE_URL}quest-assets/composition-teacher-cut.png` : `${import.meta.env.BASE_URL}quest-assets/composition-cat-cut.png`} />
        </span>
        <span>
          <span className="block text-base font-black text-stone-50">{fighterLabels[fighter]}</span>
          <span className="mt-1 block text-xs font-bold leading-5 text-stone-400">{fighter === "teacher" ? "理論と整理が得意。" : "耳とひらめきが得意。"}</span>
        </span>
      </div>
    </button>
  );
}

function CompositionSugorokuMode({ onMenu, pets, player }: { onMenu: () => void; pets: CompositionPetKey[]; player: FighterKey }) {
  const rival: FighterKey = player === "teacher" ? "cat" : "teacher";
  const selectedPets = compositionPets.filter((pet) => pets.includes(pet.key));
  const [position, setPosition] = useState(0);
  const [rivalPosition, setRivalPosition] = useState(0);
  const [turn, setTurn] = useState(1);
  const [dice, setDice] = useState<number | null>(null);
  const [rivalDice, setRivalDice] = useState<number | null>(null);
  const [diceRolling, setDiceRolling] = useState(false);
  const active = useContext(QuestActive);
  const diceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!active) {
      if (diceTimer.current !== null) clearTimeout(diceTimer.current);
      setDiceRolling(false);
    }
    return () => { if (diceTimer.current !== null) clearTimeout(diceTimer.current); };
  }, [active]);
  const [eventOpen, setEventOpen] = useState(false);
  const [selected, setSelected] = useState<Choice | null>(null);
  const [score, setScore] = useState(0);
  const [lastPetHelp, setLastPetHelp] = useState<string | null>(null);
  const [log, setLog] = useState<string[]>(["作曲旅を開始。最初の一歩は、音をよく聴くこと。"]);
  const [stats, setStats] = useState<Record<StatKey, number>>({
    melody: 35,
    harmony: 35,
    rhythm: 35,
    ear: 35,
    creativity: 35
  });
  const stage = allStages[position];
  const finished = position >= allStages.length - 1 && selected !== null;
  const gap = Math.abs(position - rivalPosition);
  const rivalPressure = gap === 0 ? "同じマスでライバルが制作ノートを覗いている。" : gap <= 2 ? "ライバルが近い。次の判断で差がつく。" : "ライバルとは少し距離がある。";
  const cellKind = position % 7 === 0 ? "チャンス" : position % 5 === 0 ? "罠" : position % 3 === 0 ? "学び" : "通常";

  function rollDice() {
    if (eventOpen) return;
    const nextDice = Math.floor(Math.random() * 6) + 1;
    const nextRivalDice = Math.floor(Math.random() * 6) + 1;
    setDiceRolling(true);
    setDice(nextDice);
    setRivalDice(nextRivalDice);
    setPosition((current) => Math.min(allStages.length - 1, current + nextDice));
    setRivalPosition((current) => Math.min(allStages.length - 1, current + nextRivalDice));
    setSelected(null);
    setLastPetHelp(null);
    setEventOpen(true);
    setLog((current) => [`${fighterLabels[player]}は${nextDice}マス、${fighterLabels[rival]}は${nextRivalDice}マス進んだ。`, ...current].slice(0, 4));
    diceTimer.current = setTimeout(() => { setDiceRolling(false); diceTimer.current = null; }, 720);
  }

  function chooseSugoroku(choice: Choice) {
    if (selected) return;
    setSelected(choice);
    const pet = selectedPets.length > 0 ? selectedPets[(turn + position) % selectedPets.length] : null;
    const petBonus = pet?.bonus ?? {};
    setStats((current) =>
      (Object.keys(current) as StatKey[]).reduce((next, key) => {
        next[key] = clamp(current[key] + (choice.changes[key] ?? 0) + (petBonus[key] ?? 0));
        return next;
      }, {} as Record<StatKey, number>)
    );
    setLastPetHelp(pet ? `${pet.name}がサポート。${Object.entries(petBonus).map(([key, value]) => `${statLabels[key as StatKey]}+${value}`).join(" / ")}` : null);
    if (choice.correct) setScore((current) => current + 1);
    setLog((current) => [`${choice.correct ? "成功" : "寄り道"}: ${stage.rule}`, ...current].slice(0, 4));
  }

  function continueTrip() {
    setEventOpen(false);
    setSelected(null);
    setTurn((current) => current + 1);
  }

  function restartSugoroku() {
    setPosition(0);
    setRivalPosition(0);
    setTurn(1);
    setDice(null);
    setRivalDice(null);
    setDiceRolling(false);
    setEventOpen(false);
    setSelected(null);
    setScore(0);
    setLastPetHelp(null);
    setLog(["作曲旅を開始。最初の一歩は、音をよく聴くこと。"]);
    setStats({ melody: 35, harmony: 35, rhythm: 35, ear: 35, creativity: 35 });
  }

  if (finished) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-5">
        <section className="rounded-lg border border-signal/30 bg-panel/90 p-5 shadow-glow">
          <p className="text-xs font-black text-signal">SUGOROKU CLEAR</p>
          <h1 className="mt-2 text-3xl font-black text-stone-50">作曲すごろく完走</h1>
          <p className="mt-3 text-sm font-bold leading-7 text-stone-300">{turn}ターンでゴール。作曲判断イベントの正解数は{score}回です。仲間は{selectedPets.map((pet) => pet.name).join("、") || "なし"}。</p>
          <Stats stats={stats} />
          <div className="mt-5 flex flex-wrap gap-3">
            <button className="rounded-lg bg-signal px-5 py-3 font-black text-black" onClick={restartSugoroku} type="button">もう一度すごろく</button>
            <button className="rounded-lg border border-white/10 bg-white/5 px-5 py-3 font-black text-stone-100" onClick={onMenu} type="button">モード選択へ</button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-5">
      <section className="mb-4 flex items-center justify-between rounded-lg border border-white/10 bg-panel/90 p-4">
        <div>
          <p className="text-xs font-black text-signal">COMPOSITION SUGOROKU</p>
          <h1 className="mt-1 text-xl font-black text-stone-50">作曲すごろく</h1>
        </div>
        <button className="rounded border border-white/10 bg-white/5 px-3 py-1 text-xs font-black text-stone-200" onClick={onMenu} type="button">モード選択へ</button>
      </section>

      <div className="lg:hidden">
        <CompositionSugorokuDuel player={player} rival={rival} playerPosition={position} rivalPosition={rivalPosition} />
      </div>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="rounded-lg border border-white/10 bg-panel/90 p-4 shadow-glow">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-bold text-stone-300">
              <span className="text-signal">{fighterLabels[player]}</span> vs <span className="text-ember">{fighterLabels[rival]}</span>
            </div>
            <div className="rounded border border-white/10 bg-black/25 px-3 py-1 text-xs font-black text-stone-300">TURN {turn}</div>
          </div>
          <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
            {allStages.map((cell, cellIndex) => (
              <div className={`relative min-h-16 rounded border p-1.5 ${cellIndex === position ? "border-signal bg-signal/10" : cellIndex === rivalPosition ? "border-ember/60 bg-ember/10" : "border-white/10 bg-black/20"}`} key={cell.id}>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[9px] font-black text-stone-500">#{cellIndex + 1}</span>
                  <span className={`h-1.5 w-1.5 rounded-full ${cellIndex % 7 === 0 ? "bg-signal" : cellIndex % 5 === 0 ? "bg-ember" : cellIndex % 3 === 0 ? "bg-warning" : "bg-white/25"}`} />
                </div>
                <div className="mt-1 line-clamp-2 text-[10px] font-black leading-4 text-stone-100">{cell.title}</div>
                <div className="absolute bottom-1 left-1 flex gap-0.5">
                  {position === cellIndex && <BoardToken fighter={player} label="P" />}
                  {rivalPosition === cellIndex && <BoardToken fighter={rival} label="R" />}
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className="rounded-lg border border-white/10 bg-panel/90 p-4 shadow-glow">
          <div className="hidden lg:block">
            <CompositionSugorokuDuel player={player} rival={rival} playerPosition={position} rivalPosition={rivalPosition} />
          </div>
          <section className="mb-3 rounded-lg border border-white/10 bg-black/20 p-3">
            <div className="flex items-center justify-between text-xs font-black text-stone-400">
              <span>現在地</span>
              <span>{position + 1} / {allStages.length}</span>
            </div>
            <p className="mt-1 text-sm font-black text-stone-50">{stage.title}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className="rounded border border-signal/30 bg-signal/10 px-2 py-1 text-[11px] font-black text-signal">{cellKind}マス</span>
              <span className="rounded border border-ember/30 bg-ember/10 px-2 py-1 text-[11px] font-black text-ember">{rivalPressure}</span>
            </div>
          </section>
          <button className="w-full rounded-lg bg-ember px-5 py-3 font-black text-white disabled:cursor-not-allowed disabled:opacity-45" disabled={eventOpen} onClick={rollDice} type="button">
            サイコロを振る
          </button>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-white/10 bg-black/20 p-3">
              <p className="text-xs font-black text-stone-400">PLAYER</p>
              <DiceFace value={dice} rolling={diceRolling} />
            </div>
            <div className="rounded-lg border border-white/10 bg-black/20 p-3">
              <p className="text-xs font-black text-stone-400">RIVAL</p>
              <DiceFace value={rivalDice} rolling={diceRolling} />
            </div>
          </div>
          <section className="mt-3 rounded-lg border border-white/10 bg-black/20 p-3">
            <p className="text-xs font-black text-signal">旅の仲間</p>
            <div className="mt-2 grid gap-2">
              {selectedPets.map((pet) => (
                <div className="flex items-center justify-between rounded border border-white/10 bg-white/[0.04] px-2 py-1.5" key={pet.key}>
                  <span className="text-xs font-black text-stone-100">{pet.name}</span>
                  <span className="text-[10px] font-black text-warning">{pet.icon}</span>
                </div>
              ))}
            </div>
          </section>
          <Stats stats={stats} />
          <section className="mt-3 rounded-lg border border-white/10 bg-black/20 p-3">
            <p className="text-xs font-black text-stone-400">イベントログ</p>
            <div className="mt-2 grid gap-1.5">
              {log.map((item, index) => (
                <p className="rounded border border-white/10 bg-white/[0.03] px-2 py-1.5 text-xs font-bold leading-5 text-stone-300" key={`${item}-${index}`}>{item}</p>
              ))}
            </div>
          </section>

          {eventOpen && (
            <section className="mt-4 rounded-lg border border-signal/25 bg-signal/10 p-4">
              <p className="text-xs font-black text-signal">作曲イベント</p>
              <h2 className="mt-1 text-xl font-black text-stone-50">{stage.title}</h2>
              <p className="mt-3 rounded border border-white/10 bg-black/20 p-3 text-sm font-black leading-7 text-stone-50">{stage.question}</p>
              {selected && (
                <div className={`mt-3 rounded border p-3 ${selected.correct ? "border-signal/35 bg-signal/10" : "border-ember/35 bg-ember/10"}`}>
                  <p className={`text-xs font-black ${selected.correct ? "text-signal" : "text-ember"}`}>{selected.correct ? "成功マス！" : "寄り道マス"}</p>
                  <p className="mt-1 text-sm font-bold leading-6 text-stone-200">{selected.result}</p>
                  <p className="mt-2 text-sm font-black text-stone-50">ルール: {stage.rule}</p>
                  {lastPetHelp && <p className="mt-2 rounded border border-warning/30 bg-warning/10 p-2 text-xs font-black text-warning">{lastPetHelp}</p>}
                </div>
              )}
              <div className="mt-3 grid gap-2">
                {stage.choices.map((choice) => {
                  const picked = selected?.id === choice.id;
                  const tone = selected && choice.correct ? "border-signal bg-signal/10" : picked ? "border-ember bg-ember/10" : "border-white/10 bg-black/20 hover:border-signal/40";
                  return (
                    <button className={`rounded border p-3 text-left text-sm font-black text-stone-50 ${tone}`} disabled={Boolean(selected)} key={choice.id} onClick={() => chooseSugoroku(choice)} type="button">
                      {choice.label}
                    </button>
                  );
                })}
              </div>
              {selected && (
                <button className="mt-3 w-full rounded-lg bg-signal px-4 py-3 font-black text-black" onClick={continueTrip} type="button">
                  旅を続ける
                </button>
              )}
            </section>
          )}
        </aside>
      </section>
      <QuestMiniPanel label="すごろくの状況">
        <CompositionSugorokuMini
          player={player} rival={rival} position={position} rivalPosition={rivalPosition}
          turn={turn} dice={dice} rivalDice={rivalDice} rolling={diceRolling}
          state={diceRolling ? "サイコロ回転中" : selected ? (selected.correct ? "正解！ 旅を続けよう" : "学びを確認中") : eventOpen ? "作曲イベントに回答中" : "サイコロを振ろう"}
        />
      </QuestMiniPanel>
    </main>
  );
}


function QuestMiniPanel({ label, children, mobileOnly = false }: { label: string; children: ReactNode; mobileOnly?: boolean }) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <aside className={`quest-mini-panel ${mobileOnly ? "quest-mini-mobile-only" : ""} ${collapsed ? "is-collapsed" : ""}`} aria-label={label}>
      <button className="quest-mini-toggle" type="button" aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)}>
        <span>{label}</span><span>{collapsed ? "開く ＋" : "閉じる ×"}</span>
      </button>
      <div className="quest-mini-content" hidden={collapsed}>{children}</div>
    </aside>
  );
}

function CompositionSugorokuMini({ player, rival, position, rivalPosition, turn, dice, rivalDice, rolling, state }: {
  player: FighterKey; rival: FighterKey; position: number; rivalPosition: number; turn: number;
  dice: number | null; rivalDice: number | null; rolling: boolean; state: string;
}) {
  return (
    <div className={`composition-battle-mini quest-sugoroku-mini ${rolling ? "is-rolling" : ""}`}>
      <p className="quest-mini-turn">TURN {turn}</p>
      <div className="quest-mini-fighters">
        {[{ fighter: player, pos: position, value: dice, label: "あなた" }, { fighter: rival, pos: rivalPosition, value: rivalDice, label: "ライバル" }].map(({ fighter, pos, value, label }) => (
          <div className="quest-mini-fighter" key={label}>
            <span className="quest-mini-role">{label}</span>
            <img alt={fighterLabels[fighter]} src={`${import.meta.env.BASE_URL}quest-assets/composition-${fighter}-cut.png`} />
            <strong>{pos + 1} / {allStages.length} マス</strong>
            <span className="quest-mini-dice">🎲 {value ?? "—"}</span>
          </div>
        ))}
      </div>
      <p className="quest-mini-state" role="status">{state}</p>
    </div>
  );
}

function BoardToken({ fighter, label }: { fighter: FighterKey; label: string }) {
  return (
    <span className={`grid h-5 w-5 place-items-center overflow-hidden rounded-full border text-[8px] font-black ${label === "P" ? "border-signal bg-signal/20 text-signal" : "border-ember bg-ember/20 text-ember"}`}>
      <img alt="" className="h-full w-full object-contain" src={fighter === "teacher" ? `${import.meta.env.BASE_URL}quest-assets/composition-teacher-cut.png` : `${import.meta.env.BASE_URL}quest-assets/composition-cat-cut.png`} />
    </span>
  );
}

function CompositionSugorokuDuel({
  player,
  playerPosition,
  rival,
  rivalPosition
}: {
  player: FighterKey;
  playerPosition: number;
  rival: FighterKey;
  rivalPosition: number;
}) {
  const diff = playerPosition - rivalPosition;
  const status = diff > 0 ? `${fighterLabels[player]}が${diff}マスリード` : diff < 0 ? `${fighterLabels[rival]}が${Math.abs(diff)}マスリード` : "同じマスでにらみ合い";

  return (
    <section className="mb-3 overflow-hidden rounded-lg border border-white/10 bg-black/25 p-3">
      <div className="relative min-h-48 rounded-lg border border-white/10 bg-gradient-to-br from-signal/10 via-black/30 to-ember/10">
        <div className="absolute left-3 top-3 rounded border border-signal/30 bg-signal/10 px-2 py-1 text-[11px] font-black text-signal">PLAYER</div>
        <div className="absolute right-3 top-3 rounded border border-ember/30 bg-ember/10 px-2 py-1 text-[11px] font-black text-ember">RIVAL</div>
        <div className="absolute inset-x-0 top-1/2 z-10 -translate-y-1/2 text-center">
          <span className="rounded-lg border border-white/15 bg-black/60 px-4 py-2 text-2xl font-black text-warning shadow-glow">VS</span>
        </div>
        <div className="composition-duel-character composition-duel-player">
          <img alt="" src={player === "teacher" ? `${import.meta.env.BASE_URL}quest-assets/composition-teacher-cut.png` : `${import.meta.env.BASE_URL}quest-assets/composition-cat-cut.png`} />
        </div>
        <div className="composition-duel-character composition-duel-rival">
          <img alt="" src={rival === "teacher" ? `${import.meta.env.BASE_URL}quest-assets/composition-teacher-cut.png` : `${import.meta.env.BASE_URL}quest-assets/composition-cat-cut.png`} />
        </div>
      </div>
      <p className="mt-2 rounded border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-black text-stone-300">{status}</p>
    </section>
  );
}

function DiceFace({ rolling, value }: { rolling: boolean; value: number | null }) {
  const shown = value ?? 1;
  return (
    <div className="mt-2 flex items-center gap-3">
      <div className={`composition-dice ${rolling ? "composition-dice-rolling" : ""}`} aria-label={`dice ${value ?? "-"}`}>
        {Array.from({ length: 9 }).map((_, index) => (
          <span className={diceDotVisible(shown, index) ? "opacity-100" : "opacity-0"} key={index} />
        ))}
      </div>
      <p className="text-3xl font-black text-stone-50">{value ?? "-"}</p>
    </div>
  );
}

function diceDotVisible(value: number, index: number) {
  const dots: Record<number, number[]> = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]
  };
  return dots[value]?.includes(index) ?? false;
}

function CompositionBattle({
  activeFighter,
  catHp,
  compact = false,
  enemy,
  enemyDefeated,
  enemyHp,
  selected,
  teacherHp
}: {
  activeFighter: keyof typeof fighterLabels;
  catHp: number;
  compact?: boolean;
  enemy: Enemy;
  enemyDefeated: boolean;
  enemyHp: number;
  selected: Choice | null;
  teacherHp: number;
}) {
  const outcomeClass = selected ? (enemyDefeated ? "composition-battle-win" : selected.correct ? "composition-battle-hit" : "composition-battle-miss") : "";
  return (
    <div className={`composition-stage composition-battle ${compact ? "composition-battle-mini" : ""} ${outcomeClass}`} aria-label={compact ? "作曲バトル ミニ表示" : "作曲バトル"}>
      <div className="composition-note composition-note-a">♪</div>
      <div className="composition-note composition-note-b">♬</div>
      <div className={`composition-character composition-teacher ${activeFighter === "teacher" ? "composition-fighter-active" : "composition-fighter-bench"}`} aria-label="作曲先生">
        <img alt="" src={`${import.meta.env.BASE_URL}quest-assets/composition-teacher-cut.png`} />
      </div>
      <div className={`composition-character composition-cat ${activeFighter === "cat" ? "composition-fighter-active" : "composition-fighter-bench"}`} aria-label="作曲ネコ">
        <img alt="" src={`${import.meta.env.BASE_URL}quest-assets/composition-cat-cut.png`} />
      </div>
      <div className={`composition-enemy composition-enemy-${enemy.type}`}>
        <img className="composition-enemy-sprite" src={`${import.meta.env.BASE_URL}quest-assets/battle/${enemySprites[enemy.type]}`} alt={enemy.name} draggable={false} />
      </div>
      <div className="composition-attack-beam" />
      <div className="composition-enemy-name">
        <span>{enemy.name}</span>
        <strong>HP {enemyHp}</strong>
      </div>
      <div className="composition-fighter-name">
        <span>{fighterLabels[activeFighter]}</span>
        <strong>HP {activeFighter === "teacher" ? teacherHp : catHp}</strong>
      </div>
    </div>
  );
}

function FighterStatus({ active, hp, label }: { active: boolean; hp: number; label: string }) {
  const status = hp <= 0 ? "力尽きた" : active ? "戦闘中" : "控え";
  return (
    <div className={`rounded-lg border p-3 ${hp <= 0 ? "border-ember/30 bg-ember/10" : active ? "border-signal/35 bg-signal/10" : "border-white/10 bg-black/20"}`}>
      <div className="flex items-center justify-between gap-2 text-xs font-black">
        <span className={active ? "text-signal" : "text-stone-300"}>{label}</span>
        <span className={hp <= 0 ? "text-ember" : "text-warning"}>HP {hp}</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded bg-black/35">
        <div className="h-full rounded bg-gradient-to-r from-signal to-warning" style={{ width: `${hp}%` }} />
      </div>
      <p className="mt-2 text-[11px] font-bold text-stone-400">{status}</p>
    </div>
  );
}

function Dialogue({ speaker, text, tone }: { speaker: string; text: string; tone: "teacher" | "cat" }) {
  return (
    <div className={`mt-3 rounded-lg border p-3 ${tone === "teacher" ? "border-signal/30 bg-signal/10" : "border-ember/30 bg-ember/10"}`}>
      <p className={`text-xs font-black ${tone === "teacher" ? "text-signal" : "text-ember"}`}>{speaker}</p>
      <p className="mt-1 text-sm font-bold leading-6 text-stone-100">{text}</p>
    </div>
  );
}

function Stats({ stats }: { stats: Record<StatKey, number> }) {
  return (
    <section className="mt-4 grid gap-3 rounded-lg border border-white/10 bg-black/20 p-4 sm:grid-cols-5">
      {(Object.keys(stats) as StatKey[]).map((key) => (
        <div key={key}>
          <div className="mb-1 flex justify-between text-[11px] text-stone-400">
            <span>{statLabels[key]}</span>
            <span>{stats[key]}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded bg-white/10">
            <div className="h-full rounded bg-gradient-to-r from-signal to-warning" style={{ width: `${stats[key]}%` }} />
          </div>
        </div>
      ))}
    </section>
  );
}
