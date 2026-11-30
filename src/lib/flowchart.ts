export type FlowNode = { id: string; label: string; x: number; y: number; w: number; h: number }
export type FlowEdge = { from: string; to: string }

export type Flowchart = { nodes: FlowNode[]; edges: FlowEdge[] }

export function buildFlowchart(title: string, sections: { title: string; steps: { caption?: string }[] }[]): Flowchart {
  const nodes: FlowNode[] = [{ id: 'root', label: title.slice(0, 80), x: 330, y: 16, w: 200, h: 44 }]
  const edges: FlowEdge[] = []
  sections.slice(0, 4).forEach((section, i) => {
    const sectionId = `s${i}`
    const x = 20 + i * 195
    nodes.push({ id: sectionId, label: section.title.slice(0, 60), x, y: 100, w: 175, h: 44 })
    edges.push({ from: 'root', to: sectionId })
    section.steps.slice(0, 4).forEach((step, j) => {
      const id = `${sectionId}-${j}`
      nodes.push({ id, label: (step.caption || `Step ${j + 1}`).slice(0, 70), x, y: 175 + j * 66, w: 175, h: 50 })
      edges.push({ from: j === 0 ? sectionId : `${sectionId}-${j - 1}`, to: id })
    })
  })
  return { nodes, edges }
}
