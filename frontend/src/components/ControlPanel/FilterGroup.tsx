/**
 * 其他过滤器组件
 * 包含机型、到达/离场、高度范围等过滤器
 */
import React from 'react';
import { Select, Radio, Slider, Space } from 'antd';
import type { RadioChangeEvent } from 'antd';
import { useFilterStore } from '../../stores/useFilterStore';

const FilterGroup: React.FC = () => {
  const {
    aircraftTypes,
    setAircraftTypes,
    adType,
    setAdType,
    altitudeRange,
    setAltitudeRange,
  } = useFilterStore();

  // 常见机型列表（后续可以从API动态获取）
  const aircraftTypeOptions = [
    { label: 'A320', value: 'A320' },
    { label: 'A321', value: 'A321' },
    { label: 'A330', value: 'A330' },
    { label: 'B737', value: 'B737' },
    { label: 'B738', value: 'B738' },
    { label: 'B787', value: 'B787' },
    { label: 'B777', value: 'B777' },
    { label: 'C919', value: 'C919' },
  ];

  const handleAdTypeChange = (e: RadioChangeEvent) => {
    const value = e.target.value;
    setAdType(value === 'all' ? null : value);
  };

  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      {/* 机型选择 */}
      <div>
        <div style={{ marginBottom: 8, fontWeight: 500 }}>机型</div>
        <Select
          mode="multiple"
          placeholder="选择机型（可多选）"
          value={aircraftTypes}
          onChange={setAircraftTypes}
          options={aircraftTypeOptions}
          style={{ width: '100%' }}
          maxTagCount="responsive"
          allowClear
        />
      </div>

      {/* 到达/离场 */}
      <div>
        <div style={{ marginBottom: 8, fontWeight: 500 }}>到达/离场</div>
        <Radio.Group
          value={adType || 'all'}
          onChange={handleAdTypeChange}
          style={{ width: '100%' }}
        >
          <Radio.Button value="all" style={{ width: '33.33%', textAlign: 'center' }}>
            全部
          </Radio.Button>
          <Radio.Button value="A" style={{ width: '33.33%', textAlign: 'center' }}>
            到达
          </Radio.Button>
          <Radio.Button value="D" style={{ width: '33.34%', textAlign: 'center' }}>
            离场
          </Radio.Button>
        </Radio.Group>
      </div>

      {/* 高度范围 */}
      <div>
        <div style={{ marginBottom: 8, fontWeight: 500 }}>
          高度范围 (英尺): {altitudeRange[0]} - {altitudeRange[1]}
        </div>
        <Slider
          range
          min={0}
          max={15000}
          step={100}
          value={altitudeRange}
          onChange={setAltitudeRange}
          marks={{
            0: '0',
            5000: '5000',
            10000: '10000',
            15000: '15000',
          }}
        />
      </div>
    </Space>
  );
};

export default FilterGroup;
