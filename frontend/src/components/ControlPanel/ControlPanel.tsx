/**
 * 控制面板组件
 * 左侧控制面板，包含所有过滤器
 */
import React, { useEffect } from 'react';
import { Card, Space, Button } from 'antd';
import { ReloadOutlined, SyncOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useFilterStore } from '../../stores/useFilterStore';
import { useMapStore } from '../../stores/useMapStore';
import { fetchDateRange } from '../../api/trajectories';
import DateRangeFilter from './DateRangeFilter';
import FlightSearch from './FlightSearch';
import FilterGroup from './FilterGroup';
import './ControlPanel.css';

const ControlPanel: React.FC = () => {
  const { reset, setDateRange, dateRange } = useFilterStore();
  const { triggerManualRefresh } = useMapStore();

  // 组件挂载时获取数据库中的最新日期并设置为默认范围，然后自动加载一次数据
  useEffect(() => {
    const loadDefaultDateRange = async () => {
      // 如果已经有日期范围，不覆盖
      if (dateRange[0] || dateRange[1]) {
        return;
      }

      try {
        const { max_date } = await fetchDateRange();
        if (max_date) {
          const maxDay = dayjs(max_date);
          // 设置默认为最新一天的12:00到23:59
          const startTime = maxDay.hour(12).minute(0).second(0);
          const endTime = maxDay.hour(23).minute(59).second(59);
          setDateRange([startTime, endTime]);
        }
      } catch (error) {
        console.error('获取默认日期范围失败:', error);
      }
    };

    loadDefaultDateRange();
  }, []); // 仅在组件挂载时执行一次

  // 首次加载时自动触发一次数据加载
  useEffect(() => {
    // 延迟一点时间，确保日期范围已经设置
    const timer = setTimeout(() => {
      triggerManualRefresh();
    }, 100);

    return () => clearTimeout(timer);
  }, []); // 仅在组件挂载时执行一次

  return (
    <div className="control-panel">
      <div className="control-panel-header">
        <h2>过滤条件</h2>
        <Button
          icon={<ReloadOutlined />}
          onClick={reset}
          type="text"
          title="重置所有过滤条件"
        >
          重置
        </Button>
      </div>

      <div className="control-panel-content">
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          {/* 手动刷新按钮 */}
          <Button
            icon={<SyncOutlined />}
            onClick={triggerManualRefresh}
            type="primary"
            block
            size="large"
            style={{ marginBottom: '8px' }}
          >
            刷新数据
          </Button>

          {/* 日期范围过滤器 */}
          <Card title="日期范围" size="small">
            <DateRangeFilter />
          </Card>

          {/* 航班号搜索 */}
          <Card title="航班号" size="small">
            <FlightSearch />
          </Card>

          {/* 其他过滤器 */}
          <Card title="其他条件" size="small">
            <FilterGroup />
          </Card>
        </Space>
      </div>
    </div>
  );
};

export default ControlPanel;
