import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { networkNodes, networkEdges } from "@/lib/threat-data";
import { Shield, AlertTriangle, Server, Globe } from "lucide-react";

export function NetworkTopology() {
  return (
    <Card className="tech-card">
      <CardHeader>
        <CardTitle>Network Topology & Attack Surface</CardTitle>
      </CardHeader>
      <CardContent>
        <svg className="w-full h-full" viewBox="0 0 700 400" style={{ minHeight: "400px" }}>
          {/* Edges (connections) */}
          {networkEdges.map((edge, i) => {
            const source = networkNodes.find(n => n.id === edge.source);
            const target = networkNodes.find(n => n.id === edge.target);
            if (!source || !target) return null;

            return (
              <g key={`edge-${i}`}>
                <line
                  x1={source.x}
                  y1={source.y}
                  x2={target.x}
                  y2={target.y}
                  stroke={edge.anomaly ? "#ef4444" : "#10b981"}
                  strokeWidth={edge.anomaly ? 3 : 1.5}
                  strokeDasharray={edge.anomaly ? "5,5" : ""}
                  opacity={0.6}
                />
                {edge.anomaly && (
                  <circle cx={(source.x + target.x) / 2} cy={(source.y + target.y) / 2} r="3" fill="#ef4444" />
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {networkNodes.map(node => (
            <g key={node.id}>
              {/* Node circle */}
              <circle
                cx={node.x}
                cy={node.y}
                r={24}
                fill={
                  node.type === "compromised" ? "#ef4444" :
                  node.type === "compromised_suspected" ? "#eab308" :
                  node.type === "internal" ? "#06b6d4" :
                  "#8b5cf6"
                }
                opacity={0.3}
              />

              {/* Node border */}
              <circle
                cx={node.x}
                cy={node.y}
                r={24}
                fill="none"
                stroke={
                  node.type === "compromised" ? "#ef4444" :
                  node.type === "compromised_suspected" ? "#eab308" :
                  node.type === "internal" ? "#06b6d4" :
                  "#8b5cf6"
                }
                strokeWidth={2}
              />

              {/* Icon */}
              <g transform={`translate(${node.x - 6}, ${node.y - 6})`}>
                {node.type === "compromised" && <AlertTriangle fill="white" width="12" height="12" />}
                {node.type === "compromised_suspected" && <Shield fill="white" width="12" height="12" />}
                {node.type === "internal" && <Server fill="white" width="12" height="12" />}
                {node.type === "external" && <Globe fill="white" width="12" height="12" />}
              </g>

              {/* Labels */}
              <text x={node.x} y={node.y + 35} textAnchor="middle" className="text-xs fill-foreground/80" fontFamily="JetBrains Mono">
                {node.label}
              </text>
              <text x={node.x} y={node.y + 48} textAnchor="middle" className="text-xs fill-foreground/50" fontFamily="JetBrains Mono">
                {node.ip}
              </text>
            </g>
          ))}
        </svg>

        {/* Legend */}
        <div className="mt-6 grid grid-cols-2 gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-cyan-500" />
            <span>Internal Safe</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <span>Suspected Compromise</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span>Compromised</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-purple-500" />
            <span>External</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
