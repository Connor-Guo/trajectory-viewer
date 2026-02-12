"""
API测试脚本
快速测试后端API是否正常工作
"""
import requests
import sys
from datetime import date


def test_health():
    """测试健康检查"""
    print("\n[1/5] 测试健康检查...")
    try:
        response = requests.get("http://127.0.0.1:8000/api/health")
        if response.status_code == 200:
            data = response.json()
            print(f"  ✓ 服务状态: {data['status']}")
            print(f"  ✓ 数据库状态: {data['database']}")
            return True
        else:
            print(f"  ✗ 健康检查失败: HTTP {response.status_code}")
            return False
    except Exception as e:
        print(f"  ✗ 无法连接到服务: {e}")
        print("  提示: 请确保后端服务已启动 (python backend/api/main.py)")
        return False


def test_flights():
    """测试航班查询"""
    print("\n[2/5] 测试航班查询...")
    try:
        response = requests.get("http://127.0.0.1:8000/api/flights", params={
            "limit": 5
        })

        if response.status_code == 200:
            flights = response.json()
            print(f"  ✓ 查询成功，找到 {len(flights)} 个航班")

            if flights:
                print("\n  航班列表:")
                for i, flight in enumerate(flights[:5], 1):
                    print(f"    {i}. {flight['flight_no']}: "
                          f"{flight.get('aircraft_type', 'N/A')} | "
                          f"{flight.get('point_count', 0)} 个轨迹点 | "
                          f"{flight.get('ad_type', 'N/A')}")
                return True, flights[0]['flight_no']  # 返回第一个航班号用于后续测试
            else:
                print("  ⚠  数据库中没有航班数据")
                print("  提示: 请先导入数据 (python cli/main.py import csv data/dev/CA3699.csv)")
                return False, None
        else:
            print(f"  ✗ 查询失败: HTTP {response.status_code}")
            return False, None

    except Exception as e:
        print(f"  ✗ 查询失败: {e}")
        return False, None


def test_trajectory_by_flight(flight_no):
    """测试航班轨迹查询"""
    print(f"\n[3/5] 测试航班轨迹查询 (航班: {flight_no})...")
    try:
        response = requests.get(f"http://127.0.0.1:8000/api/trajectories/{flight_no}")

        if response.status_code == 200:
            points = response.json()
            print(f"  ✓ 查询成功，找到 {len(points)} 个轨迹点")

            if points:
                first_point = points[0]
                last_point = points[-1]
                print(f"\n  轨迹信息:")
                print(f"    起始点: ({first_point['longitude']:.4f}, {first_point['latitude']:.4f}, {first_point['altitude']}m)")
                print(f"    结束点: ({last_point['longitude']:.4f}, {last_point['latitude']:.4f}, {last_point['altitude']}m)")
                print(f"    时间范围: {first_point['timestamp']} 至 {last_point['timestamp']}")
                return True, points
            else:
                return False, None

        elif response.status_code == 404:
            print(f"  ✗ 未找到航班 {flight_no} 的轨迹")
            return False, None
        else:
            print(f"  ✗ 查询失败: HTTP {response.status_code}")
            return False, None

    except Exception as e:
        print(f"  ✗ 查询失败: {e}")
        return False, None


def test_bbox_query(points):
    """测试边界框查询"""
    print("\n[4/5] 测试边界框查询...")

    if not points:
        print("  ⚠  跳过测试 (没有轨迹点)")
        return False

    try:
        # 使用第一个点周围的小区域
        point = points[0]
        min_lon = point['longitude'] - 0.1
        max_lon = point['longitude'] + 0.1
        min_lat = point['latitude'] - 0.1
        max_lat = point['latitude'] + 0.1

        response = requests.get("http://127.0.0.1:8000/api/trajectories", params={
            "min_lon": min_lon,
            "max_lon": max_lon,
            "min_lat": min_lat,
            "max_lat": max_lat,
            "limit": 10
        })

        if response.status_code == 200:
            results = response.json()
            print(f"  ✓ 查询成功，找到 {len(results)} 个轨迹点")
            print(f"    查询区域: [{min_lon:.4f}, {min_lat:.4f}] - [{max_lon:.4f}, {max_lat:.4f}]")
            return True
        else:
            print(f"  ✗ 查询失败: HTTP {response.status_code}")
            return False

    except Exception as e:
        print(f"  ✗ 查询失败: {e}")
        return False


def test_h3_aggregation():
    """测试H3聚合查询"""
    print("\n[5/5] 测试H3聚合查询...")
    try:
        # 南京终端区大致范围
        response = requests.get("http://127.0.0.1:8000/api/trajectories/aggregate/h3", params={
            "min_lon": 118.0,
            "max_lon": 119.0,
            "min_lat": 31.5,
            "max_lat": 32.5,
            "resolution": 9,
        })

        if response.status_code == 200:
            results = response.json()
            print(f"  ✓ 查询成功，找到 {len(results)} 个H3网格")

            if results:
                # 显示前3个最密集的网格
                sorted_results = sorted(results, key=lambda x: x['count'], reverse=True)
                print("\n  密度最高的H3网格:")
                for i, grid in enumerate(sorted_results[:3], 1):
                    avg_alt = grid.get('avg_altitude', 0)
                    print(f"    {i}. {grid['h3_index']}: "
                          f"{grid['count']} 个点 | "
                          f"{grid['flight_count']} 个航班 | "
                          f"平均高度 {avg_alt:.0f}m")
            return True
        else:
            print(f"  ✗ 查询失败: HTTP {response.status_code}")
            return False

    except Exception as e:
        print(f"  ✗ 查询失败: {e}")
        return False


def main():
    """主测试流程"""
    print("=" * 60)
    print("轨迹可视化API测试")
    print("=" * 60)

    # 测试1: 健康检查
    if not test_health():
        print("\n✗ 服务未运行，测试终止")
        sys.exit(1)

    # 测试2: 查询航班
    success, flight_no = test_flights()
    if not success or not flight_no:
        print("\n⚠  数据库中没有数据，部分测试跳过")
        print("\n建议操作:")
        print("  1. 初始化数据库: python cli/main.py db init")
        print("  2. 导入测试数据: python cli/main.py import csv data/dev/CA3699.csv")
        sys.exit(0)

    # 测试3: 查询航班轨迹
    success, points = test_trajectory_by_flight(flight_no)

    # 测试4: 边界框查询
    test_bbox_query(points)

    # 测试5: H3聚合查询
    test_h3_aggregation()

    # 总结
    print("\n" + "=" * 60)
    print("✓ API测试完成!")
    print("=" * 60)
    print("\n下一步:")
    print("  - 访问API文档: http://127.0.0.1:8000/docs")
    print("  - 导入更多数据: python cli/main.py import directory data/raw/ZSNJ")
    print("  - 查看数据库状态: python cli/main.py db status")
    print()


if __name__ == "__main__":
    main()
