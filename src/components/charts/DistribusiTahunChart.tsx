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

interface DistribusiTahunChartProps {
  data: { tahun: number; jumlah: number }[];
}

export default function DistribusiTahunChart({ data }: DistribusiTahunChartProps) {
  const labels = data.map((d) => d.tahun.toString());
  const values = data.map((d) => d.jumlah);

  const chartData = {
    labels,
    datasets: [
      {
        label: "Jumlah Siswa",
        data: values,
        backgroundColor: (context: { dataIndex: number }) => {
          const colors = ["#8b5cf6", "#a78bfa", "#7c3aed", "#6d28d9"];
          return colors[context.dataIndex % colors.length];
        },
        borderRadius: 6,
        barPercentage: 0.6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "rgba(0,0,0,0.8)",
        padding: 12,
        cornerRadius: 8,
        titleFont: { family: "Inter", size: 13 },
        bodyFont: { family: "Inter", size: 12 },
        callbacks: {
          title: (items: { label: string }[]) => `Tahun ${items[0].label}`,
          label: (item: { formattedValue: string }) => `Jumlah: ${item.formattedValue} siswa`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 12, family: "Inter" }, color: "#9ca3af" },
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
