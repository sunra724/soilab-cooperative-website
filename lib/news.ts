export function getNewsDetailHref(id: string): string {
  return `/news/${id.replaceAll("-", "")}`
}

// Some press records contain just a title and an external article link.
const pressSummaries: Record<string, string> = {
  "3c3d121e4e47801387d5d67953f75c4a": "경남대학교 RISE사업단이 공동 개최한 제6회 한일 리빙랩 네트워크 포럼 소식입니다. 한국과 일본의 리빙랩 교류를 다룬 보도 원문을 확인하세요.",
  "33dd121e4e4781759886fa0cce810371": "대학생들이 참여한 대학리빙랩 성과공유회 소식입니다. 학생들이 현장에서 진행한 프로젝트와 성과를 다룬 기사를 소개합니다.",
  "33dd121e4e4781dfb8f9ca79a63aae7d": "대구 북구 산격동의 ‘기억보듬길’을 소개합니다. 치매 예방과 인지건강을 위해 동네 길을 어떻게 활용했는지 보도 원문에서 살펴보세요.",
  "33dd121e4e4781bbb33eedac651c0b7d": "지역의 문제를 함께 해결하는 방법을 논의한 대구혁신포럼 소식입니다. 사회혁신의 새로운 모델을 주제로 열린 포럼의 보도 원문을 소개합니다.",
  "33dd121e4e4781b1b7cdcbf5b00fb9bb": "시민이 지역의 변화를 이끄는 대구의 사회혁신 사례를 소개합니다. ‘혁신 쉬운 도시’를 향한 대구의 시도를 다룬 기사입니다.",
}

function toPlainText(markdown: string): string {
  return markdown
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_~`|=-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

type NewsSummary = {
  id: string
  title: string
  description: string
  markdown: string
  category: string
  kind: "event" | "announcement"
}

export function newsDescription(item: NewsSummary) {
  const source = item.category.trim() || (item.kind === "event" ? "소이랩 행사" : "소이랩 소식")
  const value = item.description.trim() || toPlainText(item.markdown)
    || pressSummaries[item.id.replaceAll("-", "").toLowerCase()]
    || `${source} · ${item.title.trim()} | 협동조합 소이랩의 행사와 현장 소식을 확인하세요.`
  return Array.from(value.replace(/\s+/g, " ")).slice(0, 160).join("")
}
