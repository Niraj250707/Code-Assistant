import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions
} from "chart.js";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NetworkFlow } from "@/lib/mock-data";
import { useMemo } from "react";
import { format } from "date-fns";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface TrafficProps {
  flows: NetworkFlow[];
}

export function TrafficTimeSeries({ flows }: TrafficProps) {
  // Aggregate flows by minute or second for the chart
  const chartData = useMemo(() => {
    // Take last 30 flows for visibility
    const recentFlows = flows.slice(0, 30).reverse();
    
    return {
      labels: recentFlows.map(f => format(f.timestamp, "HH:mm:ss")),
      datasets: [
        {
          label: "Byte Count",
          data: recentFlows.map(f => f.byte_count),
          borderColor: "hsl(189, 94%, 43%)", // Cyan
          backgroundColor: "rgba(6, 182, 212, 0.5)",
          tension: 0.4,
          yAxisID: 'y',
        },
        {
          label: "Packet Count",
          data: recentFlows.map(f => f.packet_count),
          borderColor: "hsl(142, 71%, 45%)", // Green
          backgroundColor: "rgba(34, 197, 94, 0.5)",
          tension: 0.4,
          yAxisID: 'y1',
        },
      ],
    };
  }, [flows]);

  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: 'rgba(255, 255, 255, 0.7)',
          font: {
            family: 'Rajdhani'
          }
        }
      },
      title: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(3, 7, 18, 0.9)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        titleFont: { family: 'Rajdhani' },
        bodyFont: { family: 'JetBrains Mono' }
      }
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(255, 255, 255, 0.05)',
        },
        ticks: {
          color: 'rgba(255, 255, 255, 0.5)',
          font: { family: 'JetBrains Mono', size: 10 }
        }
      },
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        grid: {
          color: 'rgba(255, 255, 255, 0.05)',
        },
        ticks: {
          color: 'hsl(189, 94%, 43%)',
          font: { family: 'JetBrains Mono' }
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        grid: {
          drawOnChartArea: false,
        },
        ticks: {
          color: 'hsl(142, 71%, 45%)',
          font: { family: 'JetBrains Mono' }
        }
      },
    },
  };

  return (
    <Card className="tech-card col-span-2">
      <CardHeader>
        <CardTitle>Real-Time Traffic Analysis</CardTitle>
      </CardHeader>
      <CardContent className="h-[300px]">
        <Line options={options} data={chartData} />
      </CardContent>
    </Card>
  );
}
