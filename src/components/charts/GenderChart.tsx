"use client";

import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Doughnut } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend);

interface GenderChartProps {
  data: { lakiLaki: number; perempuan: number };
  total: number;
}

export default function GenderChart({ data, total }: GenderChartProps) {
  const lakiPct = ((data.lakiLaki / total) * 100).toFixed(1);
  const perempuanPct = ((data.perempuan / total) * 100).toFixed(1);

  const chartData = {
    labels: ["Laki-laki", "Perempuan"],
    datasets: [
      {
        data: [data.lakiLaki, data.perempuan],
        backgroundColor: ["#3b82f6", "#ec4899"],
        borderWidth: 0,
        hoverOffset: 8,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "60%",
    plugins: {
      legend: {
        position: "bottom" as const,
        labels: {
          usePointStyle: true,
          pointStyle: "rect",
          padding: 20,
          font: { size: 12, family: "Inter" },
        },
      },
      tooltip: {
        backgroundColor: "rgba(0,0,0,0.8)",
        padding: 12,
        cornerRadius: 8,
        titleFont: { family: "Inter", size: 13 },
        bodyFont: { family: "Inter", size: 12 },
      },
    },
  };

  return (
    <div className="relative">
      <div className="h-[220px]">
        <Doughnut data={chartData} options={options} />
      </div>
      {/* Percentage Labels */}
      <div className="flex justify-center gap-8 mt-2">
        <div className="text-center">
          <span className="text-sm font-semibold text-blue-500">Laki-laki ({lakiPct}%)</span>
        </div>
        <div className="text-center">
          <span className="text-sm font-semibold text-pink-500">Perempuan ({perempuanPct}%)</span>
        </div>
      </div>
    </div>
  );
}
