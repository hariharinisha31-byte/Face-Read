'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartTooltipContent } from '@/components/ui/chart';
import { Emotion } from '@/lib/types';

interface EmotionChartProps {
  data: Emotion[];
}

const emotionColors: { [key: string]: string } = {
  joy: 'hsl(var(--chart-1))',
  sadness: 'hsl(var(--chart-2))',
  anger: 'hsl(var(--chart-3))',
  surprise: 'hsl(var(--chart-4))',
  fear: 'hsl(var(--chart-5))',
  neutral: 'hsl(var(--muted-foreground))',
  disgust: 'hsl(var(--chart-2))', // Example color
  contempt: 'hsl(var(--chart-3))', // Example color
  default: 'hsl(var(--primary))',
};

export function EmotionChart({ data }: EmotionChartProps) {
  const chartData = data.map((emotion) => ({
    name: emotion.emotion.charAt(0).toUpperCase() + emotion.emotion.slice(1),
    value: Math.round(emotion.score * 100),
    fill: emotionColors[emotion.emotion.toLowerCase()] || emotionColors.default,
  }));

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{
            top: 5,
            right: 20,
            left: -10,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} unit="%" />
          <Tooltip
            cursor={{ fill: 'hsl(var(--muted))', radius: 4 }}
            content={<ChartTooltipContent formatter={(value) => `${value}%`}/>}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
