/**
 * 地图视图组件
 * 集成Deck.gl和OSM底图，显示轨迹数据
 */
import { useEffect, useRef, useMemo, useState } from 'react';
import DeckGL from '@deck.gl/react';
import { TileLayer } from '@deck.gl/geo-layers';
import { BitmapLayer } from '@deck.gl/layers';
import { Spin, message } from 'antd';
import { useMapStore } from '../../stores/useMapStore';
import { useSelectionStore } from '../../stores/useSelectionStore';
import { useTrajectories } from '../../hooks/useTrajectories';
import {
  createTrajectoryPointsLayer,
  type TrajectoryLayerResult,
} from './layers/TrajectoryLayer';
import './MapView.css';

// Carto OSM瓦片URL
const BASEMAP_URL = 'https://c.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png';

const MapView: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { viewState, setViewState, setViewportSize } = useMapStore();
  const { selectedFlightNo, setSelectedFlight, setHoveredPoint } =
    useSelectionStore();

  // 查询轨迹数据
  const { data: trajectories, isLoading: trajLoading, error: trajError } = useTrajectories();

  // 轨迹限制状态
  const [layerResult, setLayerResult] = useState<TrajectoryLayerResult>({
    layers: [],
    isLimited: false,
    totalFlights: 0,
    displayedFlights: 0,
  });

  // 显示错误提示
  useEffect(() => {
    if (trajError) {
      message.error(`加载轨迹数据失败: ${trajError.message}`);
    }
  }, [trajError]);

  // 监听容器尺寸变化
  useEffect(() => {
    if (!containerRef.current) return;

    const updateSize = () => {
      const { width, height } = containerRef.current!.getBoundingClientRect();
      setViewportSize(width, height);
    };

    // 初始化尺寸
    updateSize();

    // 监听窗口大小变化
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [setViewportSize]);

  // 创建底图图层
  const baseMapLayer = useMemo(
    () =>
      new TileLayer({
        id: 'base-map',
        data: BASEMAP_URL,
        minZoom: 0,
        maxZoom: 19,
        tileSize: 256,

        renderSubLayers: (props) => {
          const {
            bbox: { west, south, east, north },
          } = props.tile;

          return new BitmapLayer(props, {
            data: null,
            image: props.data,
            bounds: [west, south, east, north],
          });
        },
      }),
    []
  );

  // 创建轨迹图层（现在返回TrajectoryLayerResult）
  useEffect(() => {
    if (!trajectories || trajectories.length === 0) {
      setLayerResult({
        layers: [],
        isLimited: false,
        totalFlights: 0,
        displayedFlights: 0,
      });
      return;
    }

    const result = createTrajectoryPointsLayer({
      data: trajectories,
      selectedFlightNo,
      maxFlights: 100, // 最多显示50条航班
      onHover: (info) => {
        if (info.object) {
          setHoveredPoint(info.object);
        } else {
          setHoveredPoint(null);
        }
      },
      onClick: (info) => {
        if (info.object) {
          setSelectedFlight(info.object.flight_no);
        }
      },
    });

    setLayerResult(result);
  }, [trajectories, selectedFlightNo, setHoveredPoint, setSelectedFlight]);

  // 组合所有图层
  const layers = useMemo(() => {
    const allLayers = [baseMapLayer];
    if (layerResult.layers.length > 0) {
      allLayers.push(...layerResult.layers);
    }
    return allLayers;
  }, [baseMapLayer, layerResult.layers]);

  return (
    <div ref={containerRef} className="map-view-container">
      <DeckGL
        viewState={viewState}
        onViewStateChange={({ viewState }) => setViewState(viewState)}
        controller={{
          dragRotate: false, // 禁用旋转(2D模式)
          touchRotate: false,
        }}
        layers={layers}
        getCursor={({ isDragging, isHovering }) => {
          if (isDragging) return 'grabbing';
          if (isHovering) return 'pointer';
          return 'grab';
        }}
      >
        {/* Deck.gl会自动渲染图层 */}
      </DeckGL>

      {/* 地图信息显示 */}
      <div className="map-info">
        <div className="info-item">
          缩放级别: {viewState.zoom.toFixed(1)}
        </div>
        <div className="info-item">
          中心: [{viewState.longitude.toFixed(3)}, {viewState.latitude.toFixed(3)}]
        </div>
        {trajectories && trajectories.length > 0 && (
          <div className="info-item">
            轨迹点: {trajectories.length}
          </div>
        )}
        {selectedFlightNo && (
          <div className="info-item" style={{ color: '#1890ff' }}>
            选中: {selectedFlightNo}
          </div>
        )}
      </div>

      {/* 加载状态 */}
      {trajLoading && (
        <div className="map-loading">
          <Spin size="large" tip="加载轨迹数据..." />
        </div>
      )}

      {/* 轨迹数量限制提示 */}
      {layerResult.isLimited && !trajLoading && (
        <div className="map-hint">
          <div
            className="hint-content"
            style={{ background: 'rgba(255, 152, 0, 0.9)' }}
          >
            轨迹未完全显示：当前显示 {layerResult.displayedFlights} /{' '}
            {layerResult.totalFlights} 条航班
          </div>
        </div>
      )}
    </div>
  );
};

export default MapView;
