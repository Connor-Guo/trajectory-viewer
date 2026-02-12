/**
 * 航班信息组件
 * 显示选中航班的基本信息
 */
import React from 'react';
import { Descriptions, Tag } from 'antd';
import { useTrajectories } from '../../hooks/useTrajectories';

interface FlightInfoProps {
  flightNo: string;
}

const FlightInfo: React.FC<FlightInfoProps> = ({ flightNo }) => {
  const { data: trajectories } = useTrajectories();

  if (!trajectories || trajectories.length === 0) {
    return <div style={{ color: '#999' }}>暂无数据</div>;
  }

  // 找到该航班的所有轨迹点
  const flightPoints = trajectories.filter((p) => p.flight_no === flightNo);

  if (flightPoints.length === 0) {
    return <div style={{ color: '#999' }}>未找到航班数据</div>;
  }

  // 获取航班基本信息（从第一个点）
  const firstPoint = flightPoints[0];
  const lastPoint = flightPoints[flightPoints.length - 1];

  // 计算统计信息
  const totalPoints = flightPoints.length;
  const avgAltitude =
    flightPoints.reduce((sum, p) => sum + (p.altitude || 0), 0) / totalPoints;
  const maxAltitude = Math.max(...flightPoints.map((p) => p.altitude || 0));
  const minAltitude = Math.min(...flightPoints.map((p) => p.altitude || 0));
  const avgSpeed =
    flightPoints.reduce((sum, p) => sum + (p.speed || 0), 0) / totalPoints;

  return (
    <Descriptions column={1} size="small">
      <Descriptions.Item label="航班号">{flightNo}</Descriptions.Item>
      <Descriptions.Item label="机型">
        {firstPoint.aircraft_type || '-'}
      </Descriptions.Item>
      <Descriptions.Item label="到达/离场">
        {firstPoint.ad_type === 'A' ? (
          <Tag color="green">到达</Tag>
        ) : firstPoint.ad_type === 'D' ? (
          <Tag color="blue">离场</Tag>
        ) : (
          '-'
        )}
      </Descriptions.Item>
      <Descriptions.Item label="跑道">
        {firstPoint.runway || '-'}
      </Descriptions.Item>
      <Descriptions.Item label="开始时间">
        {new Date(firstPoint.timestamp).toLocaleString('zh-CN')}
      </Descriptions.Item>
      <Descriptions.Item label="结束时间">
        {new Date(lastPoint.timestamp).toLocaleString('zh-CN')}
      </Descriptions.Item>
      <Descriptions.Item label="轨迹点数">{totalPoints}</Descriptions.Item>
      <Descriptions.Item label="平均高度">
        {avgAltitude.toFixed(0)} 英尺
      </Descriptions.Item>
      <Descriptions.Item label="高度范围">
        {minAltitude} - {maxAltitude} 英尺
      </Descriptions.Item>
      <Descriptions.Item label="平均速度">
        {avgSpeed.toFixed(0)} 节
      </Descriptions.Item>
      <Descriptions.Item label="H3索引(分辨率11)">
        <span style={{ fontSize: '11px', fontFamily: 'monospace' }}>
          {firstPoint.h3_index_11 || '-'}
        </span>
      </Descriptions.Item>
    </Descriptions>
  );
};

export default FlightInfo;
