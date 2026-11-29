# Vuact Port 覆盖率报告

- 总公开入口数：5
- 已支持入口数：1
- unsupported 项数：3
- known-diff 项数：0
- temporary 阻塞项数：3

## Unsupported

- ./icons/close: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./sub: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./unsupported: server only API 暂不进入浏览器端 port

## Known Diff

- 无
