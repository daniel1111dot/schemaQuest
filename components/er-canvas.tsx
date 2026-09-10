'use client'

import { useEffect, useMemo, useRef } from 'react'
import { ArrowCounterClockwise } from '@phosphor-icons/react'
import { ReactFlow, ReactFlowProvider, Handle, Position, addEdge, useNodesState, useEdgesState, useReactFlow, type Node, type Edge, type NodeProps, type NodeTypes, type Connection } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import type { ErConstructionExercise } from '@/lib/curriculum'

type EntityNodeData = { name: string; attributes: string[] }

function EntityNode({ data }: NodeProps<Node<EntityNodeData>>) {
  return <div className="er-entity-node">
    <Handle type="target" position={Position.Left} />
    <h3>{data.name}</h3>
    <ul>{data.attributes.map((attribute) => <li key={attribute}>{attribute}</li>)}</ul>
    <Handle type="source" position={Position.Right} />
  </div>
}

const nodeTypes: NodeTypes = { entity: EntityNode }

// `fitView` on <ReactFlow> only runs once, at mount. On mobile the wrapper's real
// width often isn't settled yet at that point (address-bar collapse, orientation),
// so we re-fit whenever the canvas's own size actually changes.
function FitViewOnResize({ containerRef }: { containerRef: React.RefObject<HTMLDivElement | null> }) {
  const { fitView } = useReactFlow()
  useEffect(() => {
    const node = containerRef.current
    if (!node) return
    const observer = new ResizeObserver(() => fitView({ padding: 0.3, duration: 0 }))
    observer.observe(node)
    return () => observer.disconnect()
  }, [containerRef, fitView])
  return null
}

export function ErConstructionQuestion({ exercise, connected, onConnectedChange, selected, onSelect, disabled }: {
  exercise: ErConstructionExercise
  connected: boolean
  onConnectedChange: (connected: boolean) => void
  selected: string
  onSelect: (value: string) => void
  disabled: boolean
}) {
  const [first, second] = exercise.entities
  const edgeId = `${first.id}-${second.id}`
  const wrapperRef = useRef<HTMLDivElement>(null)
  const initialNodes = useMemo<Node<EntityNodeData>[]>(() => [
    { id: first.id, type: 'entity', position: { x: 20, y: 40 }, data: { name: first.name, attributes: first.attributes } },
    { id: second.id, type: 'entity', position: { x: 220, y: 40 }, data: { name: second.name, attributes: second.attributes } },
  ], [first, second])

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([])

  // The parent remounts this component (via a `key`) whenever the exercise or its
  // solved state changes, so this only needs to sync the initial edge once per mount.
  useEffect(() => { setEdges(connected ? [{ id: edgeId, source: first.id, target: second.id }] : []) }, [])

  function handleConnect(connection: Connection) {
    if (disabled) return
    setEdges(addEdge({ ...connection, id: edgeId }, []))
    onConnectedChange(true)
  }
  function toggleConnected() {
    if (disabled) return
    const next = !connected
    setEdges(next ? [{ id: edgeId, source: first.id, target: second.id }] : [])
    onConnectedChange(next)
  }
  function reset() {
    if (disabled) return
    setEdges([])
    onConnectedChange(false)
    onSelect('')
  }

  return <div className="question er-question">
    <p className="er-prompt">{exercise.prompt}</p>
    <div className="er-canvas-wrapper" ref={wrapperRef}>
      <ReactFlowProvider>
        <ReactFlow
          nodes={nodes} edges={edges} nodeTypes={nodeTypes}
          onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={handleConnect}
          nodesDraggable={!disabled} nodesConnectable={!disabled} elementsSelectable={!disabled}
          panOnScroll={false} zoomOnScroll={false} zoomOnPinch={false} zoomOnDoubleClick={false} preventScrolling={false}
          minZoom={0.3} maxZoom={1.2}
          fitView fitViewOptions={{ padding: 0.3 }} proOptions={{ hideAttribution: true }}
        >
          <FitViewOnResize containerRef={wrapperRef} />
        </ReactFlow>
      </ReactFlowProvider>
    </div>
    <div className="er-controls">
      <button type="button" className="er-connect-toggle" aria-pressed={connected} disabled={disabled} onClick={toggleConnected}>
        {connected ? `Connected: ${first.name} ↔ ${second.name}` : `Connect ${first.name} and ${second.name}`}
      </button>
      <select aria-label="Choose the relationship" value={selected} disabled={disabled} onChange={(event) => onSelect(event.target.value)}>
        <option value="" disabled>Choose the relationship</option>
        {exercise.cardinalityOptions.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </div>
    {!disabled && (connected || selected) && <button type="button" className="text-link er-reset" onClick={reset}><ArrowCounterClockwise size={16} /> Reset diagram</button>}
  </div>
}
