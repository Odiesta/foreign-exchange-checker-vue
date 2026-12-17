export default function getFlagUrl(imageCode: string) {
  return new URL(`../assets/images/flags/${imageCode}.webp`, import.meta.url).href
}
