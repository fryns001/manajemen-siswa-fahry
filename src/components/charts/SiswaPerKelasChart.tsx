"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface SiswaPerKelasChartProps {
  data: Record<string, { lakiLaki: number; perempuan: number }>;
}

export default function SiswaPerKelasChart({ data }: SiswaPerKelasChartProps) {
  const labels = Object.keys(data);
  const lakiLakiData = labels.map((k) => data[k].lakiLaki);
  const perempuanData = labels.map((k) => data[k].perempuan);

  const chartData = {
    labels,
    datasets: [
      {
        label: "Laki-Laki",
        data: lakiLakiData,
        backgroundColor: "#3b82f6",
        borderRadius: 4,
        barPercentage: 0.7,
        categoryPercentage: 0.6,
      },
      {
        label: "Perempuan",
        data: perempuanData,
        backgroundColor: "#ec4899",
        borderRadius: 4,
        barPercentage: 0.7,
        categoryPercentage: 0.6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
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
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 11, family: "Inter" }, color: "#9ca3af" },
      },
      y: {
        grid: { color: "#f3f4f6" },
        ticks: { font: { size: 11, family: "Inter" }, color: "#9ca3af", stepSize: 1 },
        beginAtZero: true,
      },
    },
  };

  return (
    <div className="h-[280px]">
      <Bar data={chartData} options={options} />
    </div>
  );
}
