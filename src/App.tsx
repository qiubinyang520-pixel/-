/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { 
  Row, Col, Card, Select, Button, Table, Space, Tag, 
  Badge, message, ConfigProvider, theme, Upload
} from 'antd';
import { 
  UndoOutlined, UploadOutlined
} from '@ant-design/icons';
import Papa from 'papaparse';
import { MOCK_DATA } from './data';
import { DeviceData, FilterValue } from './types';
import FinalStatusFilter from './components/FinalStatusFilter';
import { 
  StatusDistributionChart, 
  TradeStatusChart, 
  AreaStackedBarChart, 
  RegionRankChart 
} from './components/DashboardCharts';

function KpiCard({ title, value, subtext, color = '#00f2fe' }: { title: string, value: string | number, subtext: string, color?: string }) {
  return (
    <Card className="bg-[#101625] border-[#1f2d4d] rounded-lg text-center" bordered={false}>
      <div className="text-[13px] text-[#7a8c9e] mb-1.5">{title}</div>
      <div className="text-[28px] font-bold" style={{ color }}>{value}</div>
      <div className="text-[11px] mt-1 text-[#4caf50]">{subtext}</div>
    </Card>
  );
}

export default function App() {
  const [deviceData, setDeviceData] = useState<DeviceData[]>(MOCK_DATA);
  const [selectedFollowUp, setSelectedFollowUp] = useState<FilterValue>('ALL');
  const [selectedArea, setSelectedArea] = useState<FilterValue>('ALL');
  const [selectedFinalStatuses, setSelectedFinalStatuses] = useState<string[]>([]);

  const filteredData = useMemo(() => {
    return deviceData.filter(item => {
      const matchFollowUp = selectedFollowUp === 'ALL' || item.followUpType === selectedFollowUp;
      const matchArea = selectedArea === 'ALL' || item.area === selectedArea;
      const matchFinalStatus = selectedFinalStatuses.length === 0 || selectedFinalStatuses.includes(item.finalStatus);
      return matchFollowUp && matchArea && matchFinalStatus;
    });
  }, [deviceData, selectedFollowUp, selectedArea, selectedFinalStatuses]);

  const metrics = useMemo(() => {
    const total = filteredData.length;
    const litUp = filteredData.filter(d => d.deviceStatus === '已点亮').length;
    const noTrade = filteredData.filter(d => d.tradeStatus === '0706无交易').length;
    const followUp = filteredData.filter(d => d.followUpType !== '无').length;
    const closed = filteredData.filter(d => d.finalStatus.includes('完结')).length;

    return {
      total,
      litUp,
      noTrade,
      followUp,
      closed,
      litRate: total > 0 ? ((litUp / total) * 100).toFixed(1) : '0.0'
    };
  }, [filteredData]);

  const handleResetFilters = () => {
    setSelectedFollowUp('ALL');
    setSelectedArea('ALL');
    setSelectedFinalStatuses([]);
    message.info('筛选已全部重置');
  };

  const handleImport = (file: File) => {
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsedData = results.data as any[];
        // Map common column names if they differ slightly, or just trust the CSV headers match our interface
        const newData: DeviceData[] = parsedData.map((row, index) => ({
          id: index + 1,
          type: row.type || row['类型'] || '',
          sn: row.sn || row['SN码'] || '',
          shopId: row.shopId || row['门店号'] || '',
          region: row.region || row['行政省区'] || '',
          deviceStatus: row.deviceStatus || row['系统设备状态'] || '',
          tradeStatus: row.tradeStatus || row['交易活跃状态'] || '',
          owner: row.owner || row['店主姓名'] || '',
          followUpType: row.followUpType || row['跟进类型'] || '',
          finalStatus: row.finalStatus || row['最终状态'] || '',
          area: row.area || row['大区'] || '',
          amount: row.amount || row['供应商扣款金额'] || 0,
        }));

        if (newData.length > 0) {
          setDeviceData(newData);
          message.success(`成功导入 ${newData.length} 条数据`);
        } else {
          message.error('未能在文件中识别到有效数据');
        }
      },
      error: (error) => {
        message.error(`解析失败: ${error.message}`);
      }
    });
    return false; // Prevent auto-upload
  };

  const followUpOptions = useMemo(() => {
    const types = new Set(deviceData.map(d => d.followUpType));
    return ['ALL', ...Array.from(types)];
  }, [deviceData]);

  const areaOptions = useMemo(() => {
    const areas = new Set(deviceData.map(d => d.area));
    return ['ALL', ...Array.from(areas)];
  }, [deviceData]);

  const columns = [
    { title: '大区', dataIndex: 'area', key: 'area' },
    { title: '行政省区', dataIndex: 'region', key: 'region' },
    { title: '门店号', dataIndex: 'shopId', key: 'shopId' },
    { title: '设备SN码', dataIndex: 'sn', key: 'sn', render: (sn: string) => <span className="font-mono">{sn}</span> },
    { title: '店主姓名', dataIndex: 'owner', key: 'owner' },
    { 
      title: '系统设备状态', 
      dataIndex: 'deviceStatus', 
      key: 'deviceStatus',
      render: (status: string) => status === '已点亮' ? <Tag color="success">已点亮</Tag> : <Tag color="error">已撤机</Tag>
    },
    { title: '跟进类型', dataIndex: 'followUpType', key: 'followUpType', render: (t: string) => <Tag color="blue">{t}</Tag> },
    { 
      title: '最终状态', 
      dataIndex: 'finalStatus', 
      key: 'finalStatus',
      render: (status: string) => {
        let color = 'default';
        if (status && status.includes('完结')) color = 'success';
        else if (status === '报损') color = 'warning';
        else if (status === '一物抵一物') color = 'purple';
        return <Tag color={color}>{status || '未更新'}</Tag>;
      }
    },
    { 
      title: '供应商扣款金额', 
      dataIndex: 'amount', 
      key: 'amount', 
      render: (amount: number) => <span className={amount > 0 ? 'text-[#ff4d4f]' : 'text-[#52c41a]'}>￥{amount}</span>
    }
  ];

  return (
    <ConfigProvider theme={{ algorithm: theme.darkAlgorithm }}>
      <div className="p-5 min-h-screen">
        {/* Header */}
        <div className="flex justify-between items-center pb-4 mb-5 border-b border-[#142035]">
          <div className="flex items-center gap-4">
            <span className="text-3xl">⚡</span>
            <div>
              <h1 className="m-0 text-2xl font-bold tracking-wider bg-gradient-to-r from-[#1890ff] to-[#00f2fe] bg-clip-text text-transparent">
                支付宝碰一下设备异常跟进可视化面板
              </h1>
              <div className="text-xs text-[#5c6c84]">实时监控门店无交易、撤机设备，精细化跟进彩洋退款及数科资产录入</div>
            </div>
          </div>
          <Space>
            <Upload beforeUpload={handleImport} showUploadList={false} accept=".csv">
              <Button icon={<UploadOutlined />} className="bg-[#101625] border-[#1f2d4d] text-white">
                导入 CSV 数据
              </Button>
            </Upload>
            <Badge status="processing" text={<span className="text-[#4caf50]">设备数据已加载</span>} />
          </Space>
        </div>

        {/* Filters */}
        <div className="bg-[#101625] p-4 rounded-lg border border-[#1f2d4d] mb-5">
          <Row gutter={[16, 16]} align="middle">
            <Col xs={24} sm={8} md={6}>
              <div className="text-[#7a8c9e] text-[11px] mb-1">跟进类型</div>
              <Select 
                value={selectedFollowUp} 
                onChange={setSelectedFollowUp} 
                className="w-full"
                popupClassName="bg-[#182238]"
              >
                {followUpOptions.map(opt => (
                  <Select.Option key={opt} value={opt}>{opt === 'ALL' ? '全部跟进类型' : opt}</Select.Option>
                ))}
              </Select>
            </Col>
            
            <Col xs={24} sm={8} md={6}>
              <div className="text-[#7a8c9e] text-[11px] mb-1">所属大区 (行政区)</div>
              <Select 
                value={selectedArea} 
                onChange={setSelectedArea} 
                className="w-full"
                popupClassName="bg-[#182238]"
              >
                {areaOptions.map(opt => (
                  <Select.Option key={opt} value={opt}>{opt === 'ALL' ? '全部大区' : opt}</Select.Option>
                ))}
              </Select>
            </Col>

            <Col xs={24} sm={8} md={6}>
              <div className="text-[#7a8c9e] text-[11px] mb-1">最终状态多维筛选</div>
              <FinalStatusFilter 
                selected={selectedFinalStatuses} 
                onChange={setSelectedFinalStatuses} 
              />
            </Col>

            <Col xs={24} sm={24} md={6} className="flex justify-end pt-4 md:pt-0">
              <Button 
                icon={<UndoOutlined />} 
                onClick={handleResetFilters}
                className="bg-[#101625] border-[#1f2d4d] text-white"
              >
                重置条件
              </Button>
            </Col>
          </Row>
        </div>

        {/* KPIs */}
        <Row gutter={[16, 16]} className="mb-5">
          <Col xs={12} sm={12} md={4}>
            <KpiCard title="筛选设备总数" value={metrics.total} subtext="台" />
          </Col>
          <Col xs={12} sm={12} md={4}>
            <KpiCard title="已点亮状态" value={metrics.litUp} subtext={`占比 ${metrics.litRate}%`} color="#52c41a" />
          </Col>
          <Col xs={12} sm={12} md={4}>
            <KpiCard title="无交易异常台数" value={metrics.noTrade} subtext="需重点攻坚促活" color="#f5222d" />
          </Col>
          <Col xs={12} sm={12} md={4}>
            <KpiCard title="已开启跟进" value={metrics.followUp} subtext="持续跟进中" color="#1890ff" />
          </Col>
          <Col xs={12} sm={12} md={4}>
            <KpiCard title="已完结闭环" value={metrics.closed} subtext="完结/撤机/促活" color="#faad14" />
          </Col>
          <Col xs={12} sm={12} md={4}>
            <KpiCard 
              title="当前版本跟进率" 
              value={`${metrics.total > 0 ? ((metrics.followUp / metrics.total) * 100).toFixed(0) : 0}%`} 
              subtext="跟进质量高" 
              color="#eb2f96" 
            />
          </Col>
        </Row>

        {/* Charts */}
        <Row gutter={[16, 16]} className="mb-5">
          <Col xs={24} sm={24} md={6}>
            <Card title={<span className="text-white">设备状态分布</span>} className="bg-[#101625] border-[#1f2d4d] overflow-hidden" headStyle={{ borderBottom: '1px solid #1f2d4d' }}>
              <StatusDistributionChart data={filteredData} />
            </Card>
          </Col>
          <Col xs={24} sm={24} md={6}>
            <Card title={<span className="text-white">交易活跃状态分布</span>} className="bg-[#101625] border-[#1f2d4d] overflow-hidden" headStyle={{ borderBottom: '1px solid #1f2d4d' }}>
              <TradeStatusChart data={filteredData} />
            </Card>
          </Col>
          <Col xs={24} sm={24} md={6}>
            <Card title={<span className="text-white">各大区设备及点亮状态</span>} className="bg-[#101625] border-[#1f2d4d] overflow-hidden" headStyle={{ borderBottom: '1px solid #1f2d4d' }}>
              <AreaStackedBarChart data={filteredData} />
            </Card>
          </Col>
          <Col xs={24} sm={24} md={6}>
            <Card title={<span className="text-white">行政省区设备分布TOP</span>} className="bg-[#101625] border-[#1f2d4d] overflow-hidden" headStyle={{ borderBottom: '1px solid #1f2d4d' }}>
              <RegionRankChart data={filteredData} />
            </Card>
          </Col>
        </Row>

        {/* Table */}
        <Card 
          title={
            <div className="flex justify-between items-center w-full text-white">
              <span>设备异常跟进明细清单</span>
              <span className="text-xs font-normal text-[#7a8c9e]">
                已过滤匹配数据: <strong>{filteredData.length}</strong> 行
              </span>
            </div>
          }
          className="bg-[#101625] border-[#1f2d4d]"
          headStyle={{ borderBottom: '1px solid #1f2d4d' }}
        >
          <Table 
            dataSource={filteredData} 
            columns={columns} 
            rowKey="id"
            pagination={{ pageSize: 8, showSizeChanger: true }}
            className="dark-table"
            size="middle"
          />
        </Card>
      </div>
    </ConfigProvider>
  );
}
