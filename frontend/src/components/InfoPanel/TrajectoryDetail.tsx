/**
 * 轨迹详情组件
 * 显示选中航班的轨迹点列表
 */
import React, { useMemo } from 'react';
import { Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useTrajectories } from '../../hooks/useTrajectories';
import type { TrajectoryPoint } from '../../types/trajectory';

interface TrajectoryDetailProps {
  flightNo: string;
}

const TrajectoryDetail: React.FC<TrajectoryDetailProps> = ({ flightNo }) => {
  const { data: trajectories } = useTrajectories();

  // 过滤出该航班的轨迹点
  const flightPoints = useMemo(() => {
    if (!trajectories) return [];
    return trajectories.filter((p) => p.flight_no === flightNo);
  }, [trajectories, flightNo]);

  const columns: ColumnsType<TrajectoryPoint> = [
    {
      title: '时间',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 120,
      render: (timestamp: string) =>
        new Date(timestamp).toLocaleTimeString('zh-CN'),
    },
    {
      title: '经度',
      dataIndex: 'longitude',
      key: 'longitude',
      width: 85,
      render: (lon: number) => lon.toFixed(4),
    },
    {
      title: '纬度',
      dataIndex: 'latitude',
      key: 'latitude',
      width: 85,
      render: (lat: number) => lat.toFixed(4),
    },
    {
      title: '高度',
      dataIndex: 'altitude',
      key: 'altitude',
      width: 75,
      render: (alt: number) => alt || 0,
    },
    {
      title: '速度',
      dataIndex: 'speed',
      key: 'speed',
      width: 75,
      render: (speed: number) => speed || 0,
    },
    {
      title: 'H3索引',
      dataIndex: 'h3_index_11',
      key: 'h3_index_11',
      width: 140,
      render: (h3: string) => (
        <span style={{ fontSize: '10px', fontFamily: 'monospace' }}>
          {h3 || '-'}
        </span>
      ),
    },
  ];

  return (
    <Table
      dataSource={flightPoints}
      columns={columns}
      rowKey="id"
      size="small"
      pagination={{
        pageSize: 10,
        showSizeChanger: false,
        showTotal: (total) => `共 ${total} 个点`,
      }}
      scroll={{ y: 300 }}
    />
  );
};

export default TrajectoryDetail;
