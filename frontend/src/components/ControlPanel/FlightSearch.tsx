/**
 * 航班号搜索组件
 * 使用Ant Design的Input.Search
 * 支持正则表达式匹配
 */
import React, { useState } from 'react';
import { Input, Space, Typography } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useFilterStore } from '../../stores/useFilterStore';

const { Text } = Typography;

const FlightSearch: React.FC = () => {
  const { flightNo, setFlightNo } = useFilterStore();
  const [inputValue, setInputValue] = useState(flightNo || '');

  const handleSearch = (value: string) => {
    const trimmed = value.trim();
    setFlightNo(trimmed || null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleClear = () => {
    setInputValue('');
    setFlightNo(null);
  };

  return (
    <Space direction="vertical" size="small" style={{ width: '100%' }}>
      <Input.Search
        placeholder="支持正则，如 CA.* 或 CA36.."
        value={inputValue}
        onChange={handleChange}
        onSearch={handleSearch}
        onClear={handleClear}
        allowClear
        enterButton={<SearchOutlined />}
        style={{ width: '100%' }}
      />
      <Text type="secondary" style={{ fontSize: '12px' }}>
        示例: CA3699 (精确) | CA.* (所有CA) | .*36.* (包含36)
      </Text>
    </Space>
  );
};

export default FlightSearch;
