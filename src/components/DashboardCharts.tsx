import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { DeviceData } from '../types';

interface ChartProps {
  data: DeviceData[];
}

export function StatusDistributionChart({ data }: ChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;
    
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current, 'dark');
    }

    const statusCount: Record<string, number> = {};
    data.forEach(d => {
      statusCount[d.deviceStatus] = (statusCount[d.deviceStatus] || 0) + 1;
    });
    const chartData = Object.keys(statusCount).map(k => ({ name: k, value: statusCount[k] }));

    chartInstance.current.setOption({
      backgroundColor: 'transparent',
      tooltip: { trigger: 'item', formatter: '{b}: {c}台 ({d}%)' },
      legend: { bottom: '0', textStyle: { color: '#ccc', fontSize: 11 } },
      series: [{
        name: '设备状态',
        type: 'pie',
        radius: ['45%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 6, borderColor: '#101625', borderWidth: 2 },
        label: { show: false },
        data: chartData.length ? chartData : [{ name: '暂无数据', value: 0 }]
      }]
    });

    const handleResize = () => chartInstance.current?.resize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [data]);

  return <div ref={chartRef} className="h-[300px] w-full" />;
}

export function TradeStatusChart({ data }: ChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;
    
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current, 'dark');
    }

    const tradeCount: Record<string, number> = {};
    data.forEach(d => {
      tradeCount[d.tradeStatus] = (tradeCount[d.tradeStatus] || 0) + 1;
    });
    const chartData = Object.keys(tradeCount).map(k => ({ name: k, value: tradeCount[k] }));

    chartInstance.current.setOption({
      backgroundColor: 'transparent',
      tooltip: { trigger: 'item', formatter: '{b}: {c}台 ({d}%)' },
      legend: { bottom: '0', textStyle: { color: '#ccc', fontSize: 11 } },
      series: [{
        name: '交易状态',
        type: 'pie',
        radius: '65%',
        roseType: 'radius',
        label: { show: false },
        data: chartData.length ? chartData : [{ name: '暂无数据', value: 0 }]
      }]
    });

    const handleResize = () => chartInstance.current?.resize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [data]);

  return <div ref={chartRef} className="h-[300px] w-full" />;
}

export function AreaStackedBarChart({ data }: ChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;
    
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current, 'dark');
    }

    const areaGroupMap: Record<string, Record<string, number>> = {};
    data.forEach(d => {
      if (!areaGroupMap[d.area]) areaGroupMap[d.area] = {};
      areaGroupMap[d.area][d.deviceStatus] = (areaGroupMap[d.area][d.deviceStatus] || 0) + 1;
    });

    const categories = Object.keys(areaGroupMap);
    const litData = categories.map(c => areaGroupMap[c]['已点亮'] || 0);
    const offlineData = categories.map(c => areaGroupMap[c]['已撤机'] || 0);

    chartInstance.current.setOption({
      backgroundColor: 'transparent',
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { top: '0', textStyle: { color: '#ccc' } },
      grid: { top: '35px', left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: categories, axisLine: { lineStyle: { color: '#293854' } } },
      yAxis: { type: 'value', splitLine: { lineStyle: { color: '#1f2d4d' } } },
      series: [
        { name: '已点亮', type: 'bar', stack: 'total', color: '#1890ff', data: litData },
        { name: '已撤机', type: 'bar', stack: 'total', color: '#f5222d', data: offlineData }
      ]
    });

    const handleResize = () => chartInstance.current?.resize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [data]);

  return <div ref={chartRef} className="h-[300px] w-full" />;
}

export function RegionRankChart({ data }: ChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;
    
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current, 'dark');
    }

    const regionCount: Record<string, number> = {};
    data.forEach(d => {
      regionCount[d.region] = (regionCount[d.region] || 0) + 1;
    });
    const sortedRegions = Object.keys(regionCount)
      .map(k => ({ name: k, value: regionCount[k] }))
      .sort((a, b) => a.value - b.value);

    chartInstance.current.setOption({
      backgroundColor: 'transparent',
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { top: '10px', left: '3%', right: '10%', bottom: '3%', containLabel: true },
      xAxis: { type: 'value', splitLine: { lineStyle: { color: '#1f2d4d' } } },
      yAxis: { type: 'category', data: sortedRegions.map(r => r.name), axisLine: { lineStyle: { color: '#293854' } } },
      series: [{
        name: '设备数',
        type: 'bar',
        color: '#00f2fe',
        barWidth: '50%',
        data: sortedRegions.map(r => r.value)
      }]
    });

    const handleResize = () => chartInstance.current?.resize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [data]);

  return <div ref={chartRef} className="h-[300px] w-full" />;
}
