const sourceText = document.querySelector("#sourceText");
const resultBody = document.querySelector("#resultBody");
const totalCount = document.querySelector("#totalCount");
const uniqueCount = document.querySelector("#uniqueCount");
const wordCount = document.querySelector("#wordCount");
const sortSelect = document.querySelector("#sortSelect");
const clearButton = document.querySelector("#clearButton");

const particles = [
  "으로부터", "로부터", "에게서", "께서는", "에서는", "으로서", "으로써",
  "까지도", "마저도", "조차도", "밖에는", "에게는", "한테는",
  "께서", "에서", "에게", "한테", "보다", "처럼", "마저", "조차",
  "까지", "부터", "라도", "이나", "나마", "밖에", "으로", "라고",
  "하고", "이며", "든지", "이든", "라는", "만큼", "은", "는", "이",
  "가", "을", "를", "의", "에", "도", "만", "로", "와", "과", "랑",
  "야", "여", "께"
].sort((a, b) => b.length - a.length);

const endings = [
  "이었습니다", "였습니다", "했습니다", "됩니다", "합니다", "입니다",
  "있습니다", "없습니다",
  "습니다", "습니까", "었어요", "았어요", "였어요", "이에요", "예요",
  "네요", "어요", "아요", "여요", "거나", "지만", "면서", "도록",
  "려고", "으면", "다면", "는데", "은데", "ㄴ데", "고요", "군요",
  "다", "요", "고", "죠", "지", "게", "네", "니", "면", "며"
].sort((a, b) => b.length - a.length);

const punctuation = new Set([".", ",", "!", "?", ":", ";", "(", ")", "[", "]", "{", "}", "\"", "'", "“", "”", "‘", "’"]);

function classify(token) {
  if (/^[0-9]+([.,][0-9]+)*$/.test(token)) return "숫자";
  if (/^[a-z]+$/i.test(token)) return "영문";
  if (punctuation.has(token)) return "문장부호";
  return "단어";
}

function splitKoreanToken(token) {
  const parts = [];
  let current = token;

  while (current.length > 1) {
    const particle = particles.find((item) => current.endsWith(item) && current.length > item.length);
    if (!particle) break;
    current = current.slice(0, -particle.length);
  }

  while (current.length > 1) {
    const ending = endings.find((item) => current.endsWith(item) && current.length > item.length);
    if (!ending) break;
    current = current.slice(0, -ending.length);
  }

  if (current && !particles.includes(current) && !endings.includes(current)) parts.unshift(current);
  return parts;
}

function analyze(text) {
  const rawTokens = text.match(/[가-힣]+|[a-zA-Z]+|[0-9]+(?:[.,][0-9]+)*|[^\s가-힣a-zA-Z0-9]/g) ?? [];
  const morphemes = rawTokens
    .flatMap((token) => {
      if (/^[가-힣]+$/.test(token)) return splitKoreanToken(token);
      return [token];
    })
    .filter((token) => token && !punctuation.has(token));

  const counts = new Map();
  morphemes.forEach((token) => {
    counts.set(token, (counts.get(token) ?? 0) + 1);
  });

  return {
    rows: [...counts.entries()].map(([token, count]) => ({
      token,
      count,
      type: classify(token)
    })),
    total: morphemes.length,
    words: text.trim() ? text.trim().split(/\s+/).length : 0
  };
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#039;"
  }[char]));
}

function render() {
  const { rows, total, words } = analyze(sourceText.value);
  const sortedRows = rows.sort((a, b) => {
    if (sortSelect.value === "name") return a.token.localeCompare(b.token, "ko");
    return b.count - a.count || a.token.localeCompare(b.token, "ko");
  });

  totalCount.textContent = total.toLocaleString("ko-KR");
  uniqueCount.textContent = sortedRows.length.toLocaleString("ko-KR");
  wordCount.textContent = words.toLocaleString("ko-KR");

  if (!sortedRows.length) {
    resultBody.innerHTML = '<tr class="empty-row"><td colspan="3">분석할 글을 입력하세요.</td></tr>';
    return;
  }

  resultBody.innerHTML = sortedRows.map(({ token, type, count }) => `
    <tr>
      <td class="token-cell">${escapeHtml(token)}</td>
      <td><span class="type-chip">${type}</span></td>
      <td class="count-col">${count.toLocaleString("ko-KR")}</td>
    </tr>
  `).join("");
}

sourceText.addEventListener("input", render);
sortSelect.addEventListener("change", render);
clearButton.addEventListener("click", () => {
  sourceText.value = "";
  sourceText.focus();
  render();
});

sourceText.value = "나는 오늘 학교에 갔습니다. 나는 친구와 밥을 먹었습니다.";
render();
