import type { Scene } from './scene'

export type MindmapNode = { id: string; label: string; parentId: string | null }

export type MindmapSection = { title: string; scene: Scene | null }

export function buildMindmap(title: string, sections: MindmapSection[]): MindmapNode[] {
  const root: MindmapNode = { id: 'root', label: title, parentId: null }
  const nodes = [root]
  sections.forEach((section, i) => {
    const sectionId = `s${i}`
    nodes.push({ id: sectionId, label: section.title.slice(0, 120), parentId: 'root' })
    section.scene?.steps.forEach((step, j) => {
      nodes.push({
        id: `${sectionId}-${j}`,
        label: (step.caption || step.explanation || `Step ${j + 1}`).slice(0, 200),
        parentId: sectionId,
      })
    })
  })
  return nodes
}
