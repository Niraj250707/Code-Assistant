import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions
} from "chart.js";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface AnomaliesProps {
  stats: {
    anomaliesByType: Record<string, number>;
  };
}

export function AnomaliesByTypeChart({ stats }: AnomaliesProps) {
  const chartData = {
    labels: Object.keys(stats.anomaliesByType),
    datasets: [
      {
        label: 'Occurrences',
        data: Object.values(stats.anomaliesByType),
        backgroundColor: [
          'rgba(239, 68, 68, 0.7)',   // Red
          'rgba(234, 179, 8, 0.7)',   // Yellow
          'rgba(168, 85, 247, 0.7)',  // Purple
          'rgba(6, 182, 212, 0.7)',   // Cyan
          'rgba(249, 115, 22, 0.7)',  // Orange
        ],
        borderColor: [
          'rgba(239, 68, 68, 1)',
          'rgba(234, 179, 8, 1)',
          'rgba(168, 85, 247, 1)',
          'rgba(6, 182, 212, 1)',
          'rgba(249, 115, 22, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const options: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y' as const,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(3, 7, 18, 0.9)',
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
          font: { family: 'JetBrains Mono' }
        }
      },
      y: {
        grid: {
          display: false,
        },
        ticks: {
          color: 'rgba(255, 255, 255, 0.8)',
          font: { family: 'Rajdhani' }
        }
      }
    }
  };

  return (
    <Card className="tech-card">
      <CardHeader>
        <CardTitle>Threat Classification</CardTitle>
      </CardHeader>
      <CardContent className="h-[300px]">
        <Bar options={options} data={chartData} />
      </CardContent>
    </Card>
  );
}
