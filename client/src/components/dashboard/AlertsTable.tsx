import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { AlertCircle, AlertTriangle, CheckCircle2 } from "lucide-react";

interface Flow {
  id: string;
  timestamp: Date;
  src_ip: string;
  dst_ip: string;
  src_port: number;
  dst_port: number;
  protocol: "TCP" | "UDP";
  packet_count: number;
  byte_count: number;
  is_anomaly: boolean;
  threat_type?: string;
  severity?: "low" | "medium" | "high";
  reason?: string;
}

interface AlertsTableProps {
  flows: Flow[];
}

export function AlertsTable({ flows }: AlertsTableProps) {
  return (
    <Card className="tech-card overflow-hidden">
      <CardHeader>
        <CardTitle>Recent Network Flows & Alerts</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="h-[400px] overflow-auto">
          <Table>
            <TableHeader className="bg-muted/50 sticky top-0 backdrop-blur-md z-10">
              <TableRow>
                <TableHead className="w-[100px] font-mono">Timestamp</TableHead>
                <TableHead className="font-mono">Source</TableHead>
                <TableHead className="font-mono">Destination</TableHead>
                <TableHead className="w-[100px] font-mono">Proto</TableHead>
                <TableHead className="font-mono">Status</TableHead>
                <TableHead className="font-mono">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {flows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    No flows detected yet. Click "Simulate Traffic" to generate data.
                  </TableCell>
                </TableRow>
              ) : (
                flows.map((flow) => (
                  <TableRow 
                    key={flow.id}
                    className={`
                      border-b border-border/50
                      ${flow.severity === 'high' ? 'bg-destructive/10 hover:bg-destructive/20' : ''}
                      ${flow.severity === 'medium' ? 'bg-yellow-500/10 hover:bg-yellow-500/20' : ''}
                      ${!flow.is_anomaly ? 'hover:bg-muted/50' : ''}
                    `}
                  >
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {format(flow.timestamp, "HH:mm:ss")}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      <div className="flex flex-col">
                        <span>{flow.src_ip}</span>
                        <span className="text-muted-foreground">:{flow.src_port}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      <div className="flex flex-col">
                        <span>{flow.dst_ip}</span>
                        <span className="text-muted-foreground">:{flow.dst_port}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {flow.protocol}
                    </TableCell>
                    <TableCell>
                      {flow.is_anomaly ? (
                        <Badge 
                          variant="outline" 
                          className={`
                            ${flow.severity === 'high' ? 'border-destructive text-destructive bg-destructive/10' : ''}
                            ${flow.severity === 'medium' ? 'border-yellow-500 text-yellow-500 bg-yellow-500/10' : ''}
                            ${flow.severity === 'low' ? 'border-cyan-500 text-cyan-500 bg-cyan-500/10' : ''}
                          `}
                        >
                          {flow.severity === 'high' && <AlertCircle className="mr-1 h-3 w-3" />}
                          {flow.severity === 'medium' && <AlertTriangle className="mr-1 h-3 w-3" />}
                          {flow.threat_type}
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="border-primary text-primary bg-primary/10">
                          <CheckCircle2 className="mr-1 h-3 w-3" />
                          Normal
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate">
                      {flow.is_anomaly 
                        ? flow.reason 
                        : `${flow.byte_count} bytes, ${flow.packet_count} pkts`
                      }
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
