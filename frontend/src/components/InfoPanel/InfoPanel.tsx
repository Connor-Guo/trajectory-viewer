/**
 * 信息面板组件
 * 右侧信息面板，显示选中航班的详细信息和轨迹点列表
 */
import React from 'react';
import { Card, Empty, Divider } from 'antd';
import { useSelectionStore } from '../../stores/useSelectionStore';
import FlightInfo from './FlightInfo';
import TrajectoryDetail from './TrajectoryDetail';
import './InfoPanel.css';

const InfoPanel: React.FC = () => {
  const { selectedFlightNo, hoveredPoint } = useSelectionStore();

  return (
    <div className="info-panel">
      <div className="info-panel-header">
        <h2>信息面板</h2>
      </div>

      <div className="info-panel-content">
        {selectedFlightNo ? (
          <>
            {/* 航班基本信息 */}
            <Card title={`航班 ${selectedFlightNo}`} size="small">
              <FlightInfo flightNo={selectedFlightNo} />
            </Card>

            <Divider style={{ margin: '16px 0' }} />

            {/* 轨迹详情 */}
            <Card title="轨迹详情" size="small">
              <TrajectoryDetail flightNo={selectedFlightNo} />
            </Card>
          </>
        ) : (
          <Empty
            description="点击轨迹选择航班查看详情"
            style={{ marginTop: '40px' }}
          />
        )}

        {/* 悬停点信息 */}
        {hoveredPoint && (
          <div className="hover-info">
            <div className="hover-info-item">
              <strong>航班:</strong> {hoveredPoint.flight_no}
            </div>
            <div className="hover-info-item">
              <strong>时间:</strong> {new Date(hoveredPoint.timestamp).toLocaleString('zh-CN')}
            </div>
            <div className="hover-info-item">
              <strong>高度:</strong> {hoveredPoint.altitude || 0} 英尺
            </div>
            <div className="hover-info-item">
              <strong>速度:</strong> {hoveredPoint.speed || 0} 节
            </div>
            {hoveredPoint.h3_index_11 && (
              <div className="hover-info-item" style={{ fontSize: '11px' }}>
                <strong>H3:</strong> {hoveredPoint.h3_index_11}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default InfoPanel;
