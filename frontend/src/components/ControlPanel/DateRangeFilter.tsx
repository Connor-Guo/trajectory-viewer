/**
 * 日期范围过滤器组件
 * 使用Ant Design的RangePicker，支持精确到小时
 */
import React from 'react';
import { DatePicker } from 'antd';
import dayjs, { Dayjs } from 'dayjs';
import { useFilterStore } from '../../stores/useFilterStore';

const { RangePicker } = DatePicker;

const DateRangeFilter: React.FC = () => {
  const { dateRange, setDateRange } = useFilterStore();

  const handleChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    if (dates) {
      setDateRange(dates);
    } else {
      setDateRange([null, null]);
    }
  };

  return (
    <RangePicker
      value={dateRange}
      onChange={handleChange}
      style={{ width: '100%' }}
      placeholder={['开始时间', '结束时间']}
      format="YYYY-MM-DD HH:mm"
      showTime={{ format: 'HH:mm' }}
    />
  );
};

export default DateRangeFilter;
