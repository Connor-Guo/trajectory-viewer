/**
 * 应用主布局组件
 * 三栏布局：左侧控制面板、中间地图视图、右侧信息面板
 */
import { Layout } from 'antd';
import { useState } from 'react';
import ControlPanel from '../ControlPanel/ControlPanel';
import InfoPanel from '../InfoPanel/InfoPanel';
import './AppLayout.css';

const { Header, Content, Sider } = Layout;

interface AppLayoutProps {
  children?: React.ReactNode;
}

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const [rightCollapsed, setRightCollapsed] = useState(false);

  return (
    <Layout style={{ height: '100vh' }}>
      {/* 顶部导航栏 */}
      <Header style={{
        background: '#001529',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        color: 'white'
      }}>
        <h1 style={{
          margin: 0,
          color: 'white',
          fontSize: '20px',
          fontWeight: 600
        }}>
          终端区航迹可视化系统
        </h1>
        <div style={{ marginLeft: 'auto', color: 'rgba(255,255,255,0.65)' }}>
          Trajectory Viewer
        </div>
      </Header>

      <Layout>
        {/* 左侧控制面板 */}
        <Sider
          width={300}
          style={{
            background: '#fff',
            borderRight: '1px solid #f0f0f0',
            overflow: 'hidden'
          }}
        >
          <ControlPanel />
        </Sider>

        {/* 中间地图区域 */}
        <Content style={{ position: 'relative' }}>
          {children || (
            <div style={{
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#f5f5f5'
            }}>
              <div style={{ textAlign: 'center' }}>
                <h2>地图视图</h2>
                <p style={{ color: '#999' }}>正在加载地图组件...</p>
              </div>
            </div>
          )}
        </Content>

        {/* 右侧信息面板 */}
        <Sider
          width={400}
          collapsible
          collapsed={rightCollapsed}
          onCollapse={setRightCollapsed}
          collapsedWidth={0}
          reverseArrow
          style={{
            background: '#fff',
            borderLeft: '1px solid #f0f0f0',
            overflow: 'hidden'
          }}
        >
          <InfoPanel />
        </Sider>
      </Layout>
    </Layout>
  );
};

export default AppLayout;
